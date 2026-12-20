import type { Category, Product, Variant } from "@prisma/client";
import { parseImages } from "./db";
import type { CardProduct } from "@/components/product-card";

export function toCard(p: Product & { variants: Variant[]; category: Category | null }): CardProduct {
  return {
    slug: p.slug,
    name: p.name,
    price: p.price,
    compareAt: p.compareAt,
    image: parseImages(p.images)[0],
    category: p.category?.name,
    soldOut: p.variants.every((v) => v.stock <= 0),
  };
}
