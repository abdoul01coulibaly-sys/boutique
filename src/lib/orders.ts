import "server-only";
import { db } from "./db";

/** Annule une commande non payée et remet les articles en stock. */
export async function cancelOrderAndRestock(orderId: string) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order || order.status !== "en_attente") return;
    for (const i of order.items) {
      if (i.variantId) await tx.variant.update({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
    }
    await tx.order.update({ where: { id: orderId }, data: { status: "annulee" } });
  });
}

/**
 * Met une commande Mobile Money à jour d'après le statut officiel CinetPay.
 * Appelée par la notification CinetPay et au retour du client sur le site.
 */
export async function syncMobilePayment(orderId: string): Promise<string | null> {
  const { getPayment, FAILED_STATUSES } = await import("./cinetpay");
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.paymentMethod !== "mobile" || !order.paymentRef || order.status !== "en_attente") {
    return order?.status ?? null;
  }
  const payment = await getPayment(order.paymentRef);
  if (payment.merchantTransactionId && payment.merchantTransactionId !== order.paymentRef) return order.status;

  if (payment.status === "SUCCESS") {
    await db.order.updateMany({ where: { id: orderId, status: "en_attente" }, data: { status: "payee" } });
    return "payee";
  }
  if (FAILED_STATUSES.includes(payment.status)) {
    await cancelOrderAndRestock(orderId);
    return "annulee";
  }
  return order.status;
}
