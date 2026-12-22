import Link from "next/link";
import type { Order } from "@prisma/client";
import { formatDate, formatPrice, PAYMENT_LABELS } from "@/lib/config";
import { StatusBadge } from "./status-badge";

export function OrdersTable({ orders }: { orders: (Order & { _count: { items: number } })[] }) {
  if (orders.length === 0) return <p className="p-6 text-sm text-stone-500">Aucune commande.</p>;
  return (
    <div className="overflow-x-auto">
    <table className="w-full min-w-[640px] text-left text-sm">
      <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
        <tr><th className="p-3">N°</th><th className="p-3">Date</th><th className="p-3">Client</th><th className="p-3">Paiement</th><th className="p-3">Statut</th><th className="p-3 text-right">Total</th></tr>
      </thead>
      <tbody className="divide-y divide-stone-100">
        {orders.map((o) => (
          <tr key={o.id} className="hover:bg-stone-50">
            <td className="p-3"><Link href={`/admin/commandes/${o.id}`} className="font-medium underline">#{o.number}</Link></td>
            <td className="p-3 text-stone-500">{formatDate(o.createdAt)}</td>
            <td className="p-3">{o.name}<br /><span className="text-xs text-stone-500">{o.email}</span></td>
            <td className="p-3">{PAYMENT_LABELS[o.paymentMethod] ?? o.paymentMethod}</td>
            <td className="p-3"><StatusBadge status={o.status} /></td>
            <td className="p-3 text-right font-medium">{formatPrice(o.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
