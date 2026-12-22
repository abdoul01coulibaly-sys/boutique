"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-context";

type V = { id: string; size: string; color: string; stock: number };

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "Unique"];
const isUnique = (v: string) => v.toLowerCase() === "unique";
const sortSizes = (a: string, b: string) => {
  const ia = SIZE_ORDER.indexOf(a), ib = SIZE_ORDER.indexOf(b);
  if (ia >= 0 && ib >= 0) return ia - ib;
  return a.localeCompare(b, "fr", { numeric: true });
};

export function AddToCart({
  product,
  variants,
  onColor,
  imageFor,
}: {
  product: { slug: string; name: string; price: number; image?: string };
  variants: V[];
  onColor?: (color: string) => void;
  imageFor?: (color: string) => string | undefined;
}) {
  const { add } = useCart();
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size))].sort(sortSizes), [variants]);
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
  const [color, setColor] = useState(firstInStock?.color ?? "");
  const [size, setSize] = useState(firstInStock?.size ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = variants.find((v) => v.color === color && v.size === size);
  const stockFor = (s: string) => variants.find((v) => v.color === color && v.size === s)?.stock ?? 0;

  if (variants.length === 0) return <p className="mt-8 text-stone-500">Article bientôt disponible.</p>;

  return (
    <div className="mt-8 space-y-6">
      {colors.length > 1 || !isUnique(colors[0]) ? (
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">Finition : <span className="text-stone-900">{color}</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((c) => (
              <button key={c} onClick={() => { setColor(c); onColor?.(c); setAdded(false); }}
                className={`border px-4 py-2 text-sm ${c === color ? "border-noir bg-noir text-ivoire" : "border-stone-300 bg-white hover:border-noir"}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {(sizes.length > 1 || !isUnique(sizes[0] ?? "Unique")) && (
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{sizes.every((s) => /^\d+$/.test(s)) ? "Tour de doigt" : "Taille"} : <span className="text-stone-900">{size}</span></p>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizes.map((s) => {
            const out = stockFor(s) <= 0;
            return (
              <button key={s} disabled={out} onClick={() => { setSize(s); setQty(1); setAdded(false); }}
                className={`min-w-12 border px-3 py-2 text-sm ${s === size ? "border-noir bg-noir text-ivoire" : "border-stone-300 bg-white hover:border-noir"} ${out ? "cursor-not-allowed text-stone-300 line-through" : ""}`}>
                {s}
              </button>
            );
          })}
        </div>
      </div>
      )}
      {variant && variant.stock > 0 && variant.stock <= 3 && (
        <p className="text-sm text-or">Plus que {variant.stock} pièce{variant.stock > 1 ? "s" : ""} disponible{variant.stock > 1 ? "s" : ""}</p>
      )}

      <div className="flex items-center gap-3">
        <div className="flex items-center border border-stone-300 bg-white">
          <button className="px-3 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Moins">−</button>
          <span className="w-8 text-center text-sm">{qty}</span>
          <button className="px-3 py-2" onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))} aria-label="Plus">+</button>
        </div>
        <button
          className="btn flex-1"
          disabled={!variant || variant.stock <= 0}
          onClick={() => {
            if (!variant) return;
            add({ variantId: variant.id, slug: product.slug, name: product.name, image: imageFor?.(variant.color) ?? product.image,
              size: variant.size, color: variant.color, price: product.price, quantity: qty, maxStock: variant.stock });
            setAdded(true);
          }}
        >
          {!variant || variant.stock <= 0 ? "Épuisé" : "Ajouter au panier"}
        </button>
      </div>
      {added && (
        <p className="text-sm text-emerald-700">
          Ajouté au panier. <Link href="/panier" className="underline">Voir le panier</Link>
        </p>
      )}
    </div>
  );
}
