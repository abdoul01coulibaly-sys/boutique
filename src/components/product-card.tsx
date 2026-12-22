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
      <div className="relative aspect-[4/5] overflow-hidden bg-sable">
        <ProductImage src={p.image} alt={p.name} className="h-full w-full transition duration-700 group-hover:scale-105" />
        {p.soldOut && (
          <span className="absolute left-3 top-3 bg-ivoire/90 px-2 py-1 text-[10px] uppercase tracking-[0.2em]">Épuisé</span>
        )}
        {!p.soldOut && p.compareAt && p.compareAt > p.price && (
          <span className="absolute left-3 top-3 bg-noir px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-or-clair">Offre</span>
        )}
      </div>
      <div className="mt-4 space-y-1 text-center">
        {p.category && <p className="text-[10px] uppercase tracking-[0.3em] text-stone-500">{p.category}</p>}
        <h3 className="font-serif text-xl leading-tight">{p.name}</h3>
        <Price amount={p.price} compareAt={p.compareAt} className="text-sm tracking-wide text-stone-700" />
      </div>
    </Link>
  );
}
