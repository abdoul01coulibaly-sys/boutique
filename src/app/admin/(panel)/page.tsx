import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/config";
import { OrdersTable } from "@/components/orders-table";

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [revenue, ordersCount, pending, lowStock, recent] = await Promise.all([
    db.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: since }, status: { in: ["payee", "expediee", "livree"] } } }),
    db.order.count({ where: { createdAt: { gte: since }, status: { not: "annulee" } } }),
    db.order.count({ where: { status: { in: ["en_attente", "payee"] } } }),
    db.variant.findMany({ where: { stock: { lte: 2 }, product: { active: true } }, include: { product: true }, orderBy: { stock: "asc" }, take: 8 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { _count: { select: { items: true } } } }),
  ]);

  const stats = [
    { label: "Chiffre d'affaires encaissé (30 j)", value: formatPrice(revenue._sum.total ?? 0) },
    { label: "Commandes (30 j)", value: String(ordersCount) },
    { label: "À traiter", value: String(pending) },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl">Tableau de bord</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
            <p className="text-sm text-stone-500">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <section className="rounded-xl bg-white ring-1 ring-stone-200">
          <div className="flex items-center justify-between border-b border-stone-200 p-4">
            <h2 className="font-medium">Dernières commandes</h2>
            <Link href="/admin/commandes" className="text-sm underline">Toutes</Link>
          </div>
          <OrdersTable orders={recent} />
        </section>
        <section className="h-fit rounded-xl bg-white p-4 ring-1 ring-stone-200">
          <h2 className="font-medium">Stock faible</h2>
          {lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">Tout va bien.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {lowStock.map((v) => (
                <li key={v.id} className="flex justify-between gap-2">
                  <Link href={`/admin/produits/${v.productId}`} className="hover:underline">{v.product.name} <span className="text-stone-500">{v.color} / {v.size}</span></Link>
                  <span className={v.stock === 0 ? "text-rose-700" : "text-amber-700"}>{v.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
