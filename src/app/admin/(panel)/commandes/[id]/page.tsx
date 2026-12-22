import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, formatPrice, ORDER_STATUSES, PAYMENT_LABELS } from "@/lib/config";
import { updateOrderStatus } from "@/lib/admin-actions";
import { StatusBadge } from "@/components/status-badge";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/commandes" className="text-sm text-stone-500 hover:underline">← Commandes</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Commande #{order.number}</h1>
          <p className="text-sm text-stone-500">{formatDate(order.createdAt)} · {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
        </div>
        <form key={order.status} action={updateOrderStatus} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={order.id} />
          <StatusBadge status={order.status} />
          <select name="status" defaultValue={order.status} className="input w-40">
            {Object.entries(ORDER_STATUSES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <button className="btn whitespace-nowrap">Mettre à jour</button>
        </form>
      </div>
      <p className="text-xs text-stone-500">Passer une commande en « Annulée » remet ses articles en stock.</p>

      {order.paymentMethod === "transfert" && order.status === "en_attente" && (
        <section className="rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h2 className="font-medium">Transfert Mobile Money à vérifier : {formatPrice(order.total)}</h2>
          {order.transferRef ? (
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-stone-500">Opérateur</dt><dd className="font-medium">{order.transferOperator}</dd>
              <dt className="text-stone-500">Envoyé depuis</dt><dd className="font-medium">{order.transferPhone}</dd>
              <dt className="text-stone-500">Référence</dt><dd className="break-all font-mono font-medium">{order.transferRef}</dd>
              {order.transferAt && <><dt className="text-stone-500">Signalé le</dt><dd>{formatDate(order.transferAt)}</dd></>}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-stone-600">Le client n&apos;a pas encore indiqué de référence de transfert.</p>
          )}
          <p className="mt-3 text-xs text-stone-600">Vérifiez sur votre téléphone que vous avez bien reçu ce montant avec cette référence avant de valider.</p>
          <form action={updateOrderStatus} className="mt-3">
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="payee" />
            <button className="btn">✓ Paiement reçu</button>
          </form>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="font-medium">Articles</h2>
          <table className="mt-3 w-full text-sm">
            <tbody className="divide-y divide-stone-100">
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td className="py-2">{i.productName}<br /><span className="text-xs text-stone-500">{i.color} · {i.size}</span></td>
                  <td className="py-2 text-center">× {i.quantity}</td>
                  <td className="py-2 text-right">{formatPrice(i.unitPrice * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="mt-3 space-y-1 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Livraison</dt><dd>{formatPrice(order.shipping)}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>
        <section className="h-fit space-y-4 rounded-xl bg-white p-5 text-sm ring-1 ring-stone-200">
          <div>
            <h2 className="font-medium">Client</h2>
            <p className="mt-1">{order.name}<br /><a href={`mailto:${order.email}`} className="underline">{order.email}</a>{order.phone && <><br />{order.phone}</>}</p>
          </div>
          <div>
            <h2 className="font-medium">Livraison</h2>
            <p className="mt-1">{order.address}<br />{order.postalCode} {order.city}<br />{order.country}</p>
          </div>
          {order.notes && <div><h2 className="font-medium">Instructions</h2><p className="mt-1 whitespace-pre-line">{order.notes}</p></div>}
          {order.stripeSessionId && <p className="break-all text-xs text-stone-400">Stripe : {order.stripeSessionId}</p>}
          {order.paymentRef && <p className="break-all text-xs text-stone-400">Référence CinetPay : {order.paymentRef}</p>}
        </section>
      </div>
    </div>
  );
}
