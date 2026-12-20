import Link from "next/link";
import { db } from "@/lib/db";
import { toCard } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featured, categories] = await Promise.all([
    db.product.findMany({
      where: { active: true, featured: true },
      include: { variants: true, category: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <section className="relative overflow-hidden bg-[#efe9e1]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-stone-500">Nouvelle collection</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">L&apos;élégance du quotidien</h1>
            <p className="mt-5 max-w-md text-stone-600">
              Des matières naturelles, des coupes intemporelles et des pièces fabriquées en petites séries.
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/boutique" className="btn">Découvrir la boutique</Link>
              <Link href="/boutique?tri=nouveautes" className="btn-outline">Nouveautés</Link>
            </div>
          </div>
          <div className="hidden aspect-[4/5] rounded-2xl bg-[url('/produits/hero.svg')] bg-cover bg-center md:block" />
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <div className="flex flex-wrap gap-3">
            {categories.map((c) => (
              <Link key={c.id} href={`/boutique?categorie=${c.slug}`} className="btn-outline rounded-full">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-serif text-3xl">Nos coups de cœur</h2>
          <Link href="/boutique" className="text-sm underline underline-offset-4">Tout voir</Link>
        </div>
        {featured.length === 0 ? (
          <p className="text-stone-500">Aucun produit pour le moment.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
          </div>
        )}
      </section>
    </>
  );
}
