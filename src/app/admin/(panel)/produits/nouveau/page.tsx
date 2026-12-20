import Link from "next/link";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/product-form";

export default async function NewProduct() {
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <Link href="/admin/produits" className="text-sm text-stone-500 hover:underline">← Produits</Link>
      <h1 className="font-serif text-3xl">Nouveau produit</h1>
      <ProductForm
        categories={categories}
        initial={{ name: "", description: "", price: "", compareAt: "", categoryId: "", images: "", featured: false, active: true, variants: [] }}
      />
    </div>
  );
}
