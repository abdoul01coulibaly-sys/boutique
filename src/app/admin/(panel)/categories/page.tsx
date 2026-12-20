import { db } from "@/lib/db";
import { createCategory, deleteCategory } from "@/lib/admin-actions";

export default async function CategoriesPage() {
  const categories = await db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-serif text-3xl">Catégories</h1>
      <form action={createCategory} className="flex gap-2">
        <input name="name" required placeholder="Nouvelle catégorie" className="input" />
        <button className="btn">Ajouter</button>
      </form>
      <ul className="divide-y divide-stone-100 rounded-xl bg-white ring-1 ring-stone-200">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between p-3 text-sm">
            <span>{c.name} <span className="text-stone-400">· {c._count.products} produit(s)</span></span>
            <form action={deleteCategory}>
              <input type="hidden" name="id" value={c.id} />
              <button className="text-rose-700 hover:underline">Supprimer</button>
            </form>
          </li>
        ))}
        {categories.length === 0 && <li className="p-3 text-sm text-stone-500">Aucune catégorie.</li>}
      </ul>
    </div>
  );
}
