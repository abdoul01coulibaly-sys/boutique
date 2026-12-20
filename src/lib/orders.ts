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
