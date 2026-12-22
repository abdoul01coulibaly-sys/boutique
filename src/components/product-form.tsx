"use client";

import { startTransition, useActionState, useState } from "react";
import { saveProduct, type ProductFormState } from "@/lib/admin-actions";
import { ImageUploader } from "./image-uploader";

type Variant = { id?: string; size: string; color: string; stock: number; sku?: string };

export type ProductFormValues = {
  id?: string;
  name: string;
  description: string;
  price: string;
  compareAt: string;
  categoryId: string;
  images: string;
  featured: boolean;
  active: boolean;
  variants: Variant[];
};

export function ProductForm({ initial, categories }: { initial: ProductFormValues; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [variants, setVariants] = useState<Variant[]>(initial.variants.length ? initial.variants : [{ size: "Unique", color: "Unique", stock: 1 }]);
  const [images, setImages] = useState<string[]>(initial.images.split("\n").map((x) => x.trim()).filter(Boolean));
  const [uploading, setUploading] = useState(false);
  const [bulkSizes, setBulkSizes] = useState("Unique");
  const [bulkColor, setBulkColor] = useState("");

  const update = (i: number, patch: Partial<Variant>) => setVariants((vs) => vs.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));

  const addBulk = () => {
    const color = bulkColor.trim() || "Unique";
    const sizes = bulkSizes.split(",").map((s) => s.trim()).filter(Boolean);
    setVariants((vs) => [
      ...vs,
      ...sizes.filter((s) => !vs.some((v) => v.size === s && v.color === color)).map((size) => ({ size, color, stock: 0 })),
    ]);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      <div className="min-w-0 space-y-6">
        <section className="space-y-4 rounded-xl bg-white p-5 ring-1 ring-stone-200">
          <div>
            <label className="label" htmlFor="name">Nom *</label>
            <input id="name" name="name" defaultValue={initial.name} required className="input" />
          </div>
          <div>
            <label className="label" htmlFor="description">Description *</label>
            <textarea id="description" name="description" defaultValue={initial.description} rows={6} required className="input" />
          </div>
          <div>
            <p className="label">Photos</p>
            <input type="hidden" name="images" value={images.join("\n")} />
            <ImageUploader images={images} onChange={setImages} onBusyChange={setUploading} />
          </div>
        </section>

        <section className="rounded-xl bg-white p-5 ring-1 ring-stone-200">
          <h2 className="font-medium">Déclinaisons et stock</h2>
          <p className="mt-1 text-xs text-stone-500">Finition : or, argent, or rose… Taille : tour de doigt pour une bague (50, 52…), ou « Unique ».</p>
          <div className="mt-3 flex flex-wrap items-end gap-2 rounded-md bg-stone-50 p-3 text-sm">
            <div><label className="label">Tailles (séparées par des virgules)</label><input value={bulkSizes} onChange={(e) => setBulkSizes(e.target.value)} className="input w-48" /></div>
            <div><label className="label">Finition</label><input value={bulkColor} onChange={(e) => setBulkColor(e.target.value)} placeholder="ex. Or jaune" className="input w-36" /></div>
            <button type="button" onClick={addBulk} className="btn-outline">Générer</button>
          </div>
          <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[460px] text-sm">
            <thead className="text-left text-xs uppercase text-stone-500">
              <tr><th className="pb-2">Taille</th><th className="pb-2">Finition</th><th className="pb-2">Stock</th><th className="pb-2">SKU</th><th /></tr>
            </thead>
            <tbody>
              {variants.map((v, i) => (
                <tr key={v.id ?? `new-${i}`}>
                  <td className="pr-2 pb-2"><input value={v.size} onChange={(e) => update(i, { size: e.target.value })} className="input" /></td>
                  <td className="pr-2 pb-2"><input value={v.color} onChange={(e) => update(i, { color: e.target.value })} className="input" /></td>
                  <td className="pr-2 pb-2"><input type="number" min={0} value={v.stock} onChange={(e) => update(i, { stock: Math.max(0, parseInt(e.target.value || "0", 10)) })} className="input w-24" /></td>
                  <td className="pr-2 pb-2"><input value={v.sku ?? ""} onChange={(e) => update(i, { sku: e.target.value })} className="input" /></td>
                  <td className="pb-2"><button type="button" onClick={() => setVariants((vs) => vs.filter((_, idx) => idx !== i))} className="px-2 text-rose-700" aria-label="Supprimer">✕</button></td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <button type="button" onClick={() => setVariants((vs) => [...vs, { size: "", color: vs.at(-1)?.color ?? "Unique", stock: 0 }])} className="btn-outline mt-2">+ Ligne</button>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-xl bg-white p-5 ring-1 ring-stone-200">
        <div>
          <label className="label" htmlFor="price">Prix *</label>
          <input id="price" name="price" defaultValue={initial.price} inputMode="decimal" required className="input" placeholder="49.90" />
        </div>
        <div>
          <label className="label" htmlFor="compareAt">Prix barré (promo)</label>
          <input id="compareAt" name="compareAt" defaultValue={initial.compareAt} inputMode="decimal" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="categoryId">Catégorie</label>
          <select id="categoryId" name="categoryId" defaultValue={initial.categoryId} className="input">
            <option value="">— Aucune —</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={initial.active} /> En ligne</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={initial.featured} /> Coup de cœur (page d&apos;accueil)</label>
        {state.error && <p className="rounded-md bg-rose-50 p-3 text-sm text-rose-800">{state.error}</p>}
        <button className="btn w-full" disabled={pending || uploading}>{uploading ? "Photos en cours d'envoi…" : pending ? "Enregistrement…" : "Enregistrer"}</button>
      </aside>
    </form>
  );
}
