import Link from "next/link";
import { db, parseImages } from "@/lib/db";
import { formatPrice } from "@/lib/config";
import { ProductImage } from "@/components/product-image";

export default async function ProductsPage() {
  const products = await db.product.findMany({ orderBy: { createdAt: "desc" }, include: { variants: true, category: true } });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Produits</h1>
        <Link href="/admin/produits/nouveau" className="btn">+ Nouveau produit</Link>
      </div>
      <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-stone-200">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
            <tr><th className="p-3">Produit</th><th className="p-3">Catégorie</th><th className="p-3">Prix</th><th className="p-3">Stock</th><th className="p-3">Statut</th></tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="hover:bg-stone-50">
                  <td className="p-3">
                    <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3">
                      <ProductImage src={parseImages(p.images)[0]} alt="" className="h-12 w-10 rounded" />
                      <span className="font-medium underline">{p.name}</span>
                    </Link>
                  </td>
                  <td className="p-3 text-stone-500">{p.category?.name ?? "—"}</td>
                  <td className="p-3">{formatPrice(p.price)}</td>
                  <td className={`p-3 ${stock === 0 ? "text-rose-700" : ""}`}>{stock} <span className="text-stone-400">({p.variants.length} décl.)</span></td>
                  <td className="p-3">{p.active ? "En ligne" : <span className="text-stone-400">Masqué</span>}{p.featured && " · ★"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && <p className="p-6 text-sm text-stone-500">Aucun produit.</p>}
      </div>
    </div>
  );
}
