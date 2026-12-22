import Link from "next/link";
import { db } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/config";
import { OrdersTable } from "@/components/orders-table";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string }> }) {
  const { statut, q } = await searchParams;
  const digits = q?.replace("#", "");
  const num = digits && /^\d+$/.test(digits) ? Number(digits) : undefined;
  const orders = await db.order.findMany({
    where: {
      ...(statut ? { status: statut } : {}),
      ...(q ? { OR: [{ email: { contains: q, mode: "insensitive" as const } }, { name: { contains: q, mode: "insensitive" as const } }, ...(num ? [{ number: num }] : [])] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl">Commandes</h1>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href="/admin/commandes" className={`rounded-full px-3 py-1 ${!statut ? "bg-stone-900 text-white" : "bg-white ring-1 ring-stone-200"}`}>Toutes</Link>
        {Object.entries(ORDER_STATUSES).map(([k, s]) => (
          <Link key={k} href={`/admin/commandes?statut=${k}`} className={`rounded-full px-3 py-1 ${statut === k ? "bg-stone-900 text-white" : "bg-white ring-1 ring-stone-200"}`}>{s.label}</Link>
        ))}
        <form className="flex w-full gap-2 sm:ml-auto sm:w-auto">
          {statut && <input type="hidden" name="statut" value={statut} />}
          <input name="q" defaultValue={q} placeholder="N°, nom ou e-mail" className="input sm:w-56" />
          <button className="btn">Chercher</button>
        </form>
      </div>
      <div className="rounded-xl bg-white ring-1 ring-stone-200"><OrdersTable orders={orders} /></div>
    </div>
  );
}
