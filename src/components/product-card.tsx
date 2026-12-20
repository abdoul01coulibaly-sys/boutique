import Link from "next/link";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export type CardProduct = {
  slug: string;
  name: string;
  price: number;
  compareAt: number | null;
  image?: string;
  category?: string | null;
  soldOut: boolean;
};

export function ProductCard({ p }: { p: CardProduct }) {
  return (
    <Link href={`/produit/${p.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-stone-100">
        <ProductImage src={p.image} alt={p.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
        {p.soldOut && (
          <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-1 text-xs font-medium">Épuisé</span>
        )}
        {!p.soldOut && p.compareAt && p.compareAt > p.price && (
          <span className="absolute left-3 top-3 rounded bg-rose-700 px-2 py-1 text-xs font-medium text-white">Promo</span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        {p.category && <p className="text-xs uppercase tracking-wider text-stone-500">{p.category}</p>}
        <h3 className="font-medium">{p.name}</h3>
        <Price amount={p.price} compareAt={p.compareAt} className="text-sm" />
      </div>
    </Link>
  );
}
