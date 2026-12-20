import { notFound } from "next/navigation";
import Link from "next/link";
import { db, parseImages } from "@/lib/db";
import { Price } from "@/components/price";
import { ProductView } from "./product-view";

export const dynamic = "force-dynamic";

async function getProduct(slug: string) {
  return db.product.findFirst({
    where: { slug, active: true },
    include: { variants: { orderBy: { id: "asc" } }, category: true },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description.slice(0, 160) } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const images = parseImages(p.images);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-6 text-sm text-stone-500">
        <Link href="/boutique" className="hover:underline">Boutique</Link>
        {p.category && (
          <> / <Link href={`/boutique?categorie=${p.category.slug}`} className="hover:underline">{p.category.name}</Link></>
        )}
      </nav>
      <ProductView
        product={{ slug: p.slug, name: p.name, price: p.price }}
        images={images}
        variants={p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock }))}
      >
        <h1 className="font-serif text-4xl">{p.name}</h1>
        <Price amount={p.price} compareAt={p.compareAt} className="mt-3 block text-xl" />
        <p className="mt-6 whitespace-pre-line leading-relaxed text-stone-600">{p.description}</p>
      </ProductView>
    </div>
  );
}
