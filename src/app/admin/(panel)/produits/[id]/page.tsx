import Link from "next/link";
import { notFound } from "next/navigation";
import { db, parseImages } from "@/lib/db";
import { toMajor } from "@/lib/config";
import { deleteProduct } from "@/lib/admin-actions";
import { ProductForm } from "@/components/product-form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const [p, categories] = await Promise.all([
    db.product.findUnique({ where: { id: (await params).id }, include: { variants: { orderBy: { id: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!p) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/produits" className="text-sm text-stone-500 hover:underline">← Produits</Link>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">{p.name}</h1>
        <div className="flex items-center gap-4 text-sm">
          <Link href={`/produit/${p.slug}`} target="_blank" className="underline">Voir sur la boutique ↗</Link>
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={p.id} />
            <button className="text-rose-700 hover:underline">Supprimer</button>
          </form>
        </div>
      </div>
      <ProductForm
        categories={categories}
        initial={{
          id: p.id,
          name: p.name,
          description: p.description,
          price: String(toMajor(p.price)),
          compareAt: p.compareAt ? String(toMajor(p.compareAt)) : "",
          categoryId: p.categoryId ?? "",
          images: parseImages(p.images).join("\n"),
          featured: p.featured,
          active: p.active,
          variants: p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock, sku: v.sku ?? "" })),
        }}
      />
    </div>
  );
}
