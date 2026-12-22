import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice, ORDER_STATUSES } from "@/lib/config";
import { variantLabel } from "@/lib/variant-label";
import { ClearCart } from "./clear-cart";
import { syncMobilePayment } from "@/lib/orders";
import { mobileAccounts, transferHolder } from "@/lib/transfer";
import { TransferBox } from "./transfer-box";

export const dynamic = "force-dynamic";
export const metadata = { title: "Merci pour votre commande" };

export default async function Confirmation({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paiement?: string }>;
}) {
  const { id } = await params;
  const { paiement } = await searchParams;
  // Au retour de CinetPay, on demande le statut sans attendre la notification
  if (paiement === "ok") await syncMobilePayment(id).catch(() => null);
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const status = ORDER_STATUSES[order.status];

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      {order.status !== "annulee" && <ClearCart />}
      <p className="text-xs uppercase tracking-[0.3em] text-stone-500">Commande n° {order.number}</p>
      <h1 className="mt-3 font-serif text-4xl">Merci {order.name.split(" ")[0]} !</h1>
      <p className="mt-4 text-stone-600">
        {order.paymentMethod === "livraison"
          ? "Votre commande est enregistrée. Vous la réglerez à la livraison."
          : order.paymentMethod === "transfert" && order.status === "en_attente"
            ? "Votre commande est enregistrée. Il ne reste plus qu'à la régler par Mobile Money (voir ci-dessous)."
          : order.status === "annulee"
            ? "Le paiement n'a pas abouti et la commande a été annulée. Vous pouvez recommencer depuis votre panier."
          : order.status === "payee"
            ? "Votre paiement a bien été reçu."
            : paiement === "ok"
              ? "Votre paiement est en cours de validation ; la commande sera confirmée dans quelques instants."
              : "Votre commande est en attente de paiement."}
      </p>
      <p className="mt-2 text-sm text-stone-500">Conservez ce numéro pour toute question. Contact : {order.email}.</p>

      {order.paymentMethod === "transfert" && order.status === "en_attente" && (
        <TransferBox
          orderId={order.id}
          amount={formatPrice(order.total)}
          accounts={mobileAccounts()}
          holder={transferHolder()}
          declared={order.transferRef ? { operator: order.transferOperator ?? "", phone: order.transferPhone ?? "", reference: order.transferRef } : null}
        />
      )}

      <div className="mt-8 bg-white p-6 ring-1 ring-stone-200">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Récapitulatif</h2>
          {status && <span className={`rounded-full px-3 py-1 text-xs ${status.className}`}>{status.label}</span>}
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between">
              <span>{i.quantity} × {i.productName} <span className="text-stone-500">{variantLabel(i.color, i.size)}</span></span>
              <span>{formatPrice(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-stone-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Livraison</dt><dd>{order.shipping === 0 ? "Offerte" : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
        <div className="mt-4 border-t border-stone-200 pt-4 text-sm text-stone-600">
          <p className="font-medium text-stone-900">Livraison à</p>
          <p>{order.name}<br />{order.address}<br />{order.postalCode} {order.city}, {order.country}</p>
        </div>
      </div>
      <Link href="/boutique" className="btn mt-8">Continuer mes achats</Link>
    </div>
  );
}
