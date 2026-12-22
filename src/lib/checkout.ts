"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { CURRENCY, SITE_URL, shippingFor, toMajor } from "./config";
import { getStripe, stripeEnabled } from "./stripe";
import { cancelOrderAndRestock } from "./orders";
import { cinetpayEnabled, createPayment, newMerchantTransactionId } from "./cinetpay";
import { transferEnabled } from "./transfer";

const schema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide"),
  name: z.string().trim().min(2, "Nom requis"),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().min(4, "Adresse requise"),
  city: z.string().trim().min(2, "Ville requise"),
  postalCode: z.string().trim().min(2, "Code postal requis").max(12),
  country: z.string().trim().min(2, "Pays requis"),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["stripe", "mobile", "transfert", "livraison"]),
  items: z
    .array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Votre panier est vide"),
});

export type CheckoutState = { error?: string; fieldErrors?: Record<string, string> };

class StockError extends Error {}

/** Deux commandes simultanées peuvent viser le même numéro : on réessaie dans ce cas. */
async function withRetryOnConflict<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code !== "P2002" || i >= attempts) throw e;
    }
  }
}

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") || "[]"));
  } catch {
    return { error: "Panier illisible, veuillez réessayer." };
  }
  const parsed = schema.safeParse({
    ...Object.fromEntries(
      ["email", "name", "phone", "address", "city", "postalCode", "country", "notes", "paymentMethod"].map((k) => [
        k,
        (formData.get(k) as string | null) || undefined,
      ]),
    ),
    items,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: fieldErrors.items ?? "Veuillez corriger le formulaire.", fieldErrors };
  }
  const data = parsed.data;
  if (data.paymentMethod === "stripe" && !stripeEnabled) {
    return { error: "Le paiement par carte n'est pas disponible pour le moment." };
  }
  if (data.paymentMethod === "transfert" && !transferEnabled()) {
    return { error: "Le paiement par transfert Mobile Money n'est pas disponible pour le moment." };
  }
  if (data.paymentMethod === "mobile" && !cinetpayEnabled) {
    return { error: "Le paiement Mobile Money n'est pas disponible pour le moment." };
  }

  // Regroupe les éventuels doublons
  const qtyByVariant = new Map<string, number>();
  for (const it of data.items) qtyByVariant.set(it.variantId, (qtyByVariant.get(it.variantId) ?? 0) + it.quantity);

  let order;
  try {
    order = await withRetryOnConflict(() => db.$transaction(async (tx) => {
      const variants = await tx.variant.findMany({
        where: { id: { in: [...qtyByVariant.keys()] } },
        include: { product: true },
      });
      if (variants.length !== qtyByVariant.size) throw new StockError("Un article de votre panier n'existe plus.");

      let subtotal = 0;
      const lines = variants.map((v) => {
        const quantity = qtyByVariant.get(v.id)!;
        if (!v.product.active) throw new StockError(`« ${v.product.name} » n'est plus disponible.`);
        subtotal += v.product.price * quantity;
        return { v, quantity };
      });

      // Décrément conditionnel : échoue si le stock a changé entre-temps
      for (const { v, quantity } of lines) {
        const res = await tx.variant.updateMany({
          where: { id: v.id, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (res.count === 0) {
          throw new StockError(`Stock insuffisant pour « ${v.product.name} » (${v.color}, ${v.size}). Il en reste ${v.stock}.`);
        }
      }

      const shipping = shippingFor(subtotal);
      const last = await tx.order.findFirst({ orderBy: { number: "desc" }, select: { number: true } });

      return tx.order.create({
        data: {
          number: (last?.number ?? 1000) + 1,
          email: data.email,
          name: data.name,
          phone: data.phone,
          address: data.address,
          city: data.city,
          postalCode: data.postalCode,
          country: data.country,
          notes: data.notes,
          paymentMethod: data.paymentMethod,
          subtotal,
          shipping,
          total: subtotal + shipping,
          currency: CURRENCY,
          items: {
            create: lines.map(({ v, quantity }) => ({
              productId: v.productId,
              variantId: v.id,
              productName: v.product.name,
              size: v.size,
              color: v.color,
              unitPrice: v.product.price,
              quantity,
            })),
          },
        },
        include: { items: true },
      });
    }));
  } catch (e) {
    if (e instanceof StockError) return { error: e.message };
    console.error(e);
    return { error: "Une erreur est survenue, veuillez réessayer." };
  }

  if (data.paymentMethod === "mobile") {
    let url: string;
    try {
      // L'identifiant est enregistré avant l'appel, pour que la notification retrouve toujours la commande
      const ref = newMerchantTransactionId(order.number);
      await db.order.update({ where: { id: order.id }, data: { paymentRef: ref } });
      const payment = await createPayment({
        merchantTransactionId: ref,
        orderId: order.id,
        orderNumber: order.number,
        amount: order.total,
        name: order.name,
        email: order.email,
      });
      await db.order.update({ where: { id: order.id }, data: { paymentToken: payment.notifyToken } });
      url = payment.paymentUrl;
    } catch (e) {
      console.error("CinetPay :", e);
      await cancelOrderAndRestock(order.id);
      return { error: "Impossible d'ouvrir le paiement Mobile Money pour le moment. Réessayez ou choisissez le paiement à la livraison." };
    }
    redirect(url);
  }

  if (data.paymentMethod === "stripe") {
    let url: string | null = null;
    try {
      const session = await getStripe().checkout.sessions.create({
        mode: "payment",
        customer_email: order.email,
        client_reference_id: order.id,
        metadata: { orderId: order.id },
        line_items: [
          ...order.items.map((i) => ({
            quantity: i.quantity,
            price_data: {
              currency: CURRENCY.toLowerCase(),
              unit_amount: i.unitPrice,
              product_data: { name: `${i.productName} — ${i.color} / ${i.size}` },
            },
          })),
          ...(order.shipping > 0
            ? [{ quantity: 1, price_data: { currency: CURRENCY.toLowerCase(), unit_amount: order.shipping, product_data: { name: "Livraison" } } }]
            : []),
        ],
        success_url: `${SITE_URL}/commande/confirmation/${order.id}?paiement=ok`,
        cancel_url: `${SITE_URL}/commande?annule=1`,
        expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 h
      });
      await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
      url = session.url;
    } catch (e) {
      console.error("Stripe :", e);
      await cancelOrderAndRestock(order.id);
      return { error: `Impossible d'initialiser le paiement (${toMajor(order.total)} ${CURRENCY}). Réessayez ou choisissez le paiement à la livraison.` };
    }
    redirect(url!);
  }

  redirect(`/commande/confirmation/${order.id}`);
}
