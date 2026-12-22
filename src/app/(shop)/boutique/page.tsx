import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { toCard } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Boutique" };

const SORTS: Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput }> = {
  nouveautes: { label: "Nouveautés", orderBy: { createdAt: "desc" } },
  "prix-asc": { label: "Prix croissant", orderBy: { price: "asc" } },
  "prix-desc": { label: "Prix décroissant", orderBy: { price: "desc" } },
  nom: { label: "Nom", orderBy: { name: "asc" } },
};

export default async function Catalogue({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string; q?: string; tri?: string }>;
}) {
  const { categorie, q, tri = "nouveautes" } = await searchParams;
  const sort = SORTS[tri] ?? SORTS.nouveautes;

  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.findMany({
      where: {
        active: true,
        ...(categorie ? { category: { slug: categorie } } : {}),
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { description: { contains: q, mode: "insensitive" as const } }] } : {}),
      },
      include: { variants: true, category: true },
      orderBy: sort.orderBy,
    }),
  ]);

  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { categorie, q, tri, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return `/boutique?${p.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl">Boutique</h1>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={qs({ categorie: undefined })} className={`rounded-full border px-4 py-1.5 ${!categorie ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}>
            Tout
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={qs({ categorie: c.slug })} className={`rounded-full border px-4 py-1.5 ${categorie === c.slug ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}>
              {c.name}
            </Link>
          ))}
        </div>
        <form className="flex gap-2" action="/boutique">
          {categorie && <input type="hidden" name="categorie" value={categorie} />}
          <input name="q" defaultValue={q} placeholder="Rechercher…" className="input w-48" />
          <select name="tri" defaultValue={tri} className="input w-44">
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <button className="btn">OK</button>
        </form>
      </div>

      <p className="mt-6 text-sm text-stone-500">{products.length} article{products.length > 1 ? "s" : ""}</p>
      <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
      </div>
      {products.length === 0 && <p className="mt-10 text-stone-500">Aucun article ne correspond à votre recherche.</p>}
    </div>
  );
}
