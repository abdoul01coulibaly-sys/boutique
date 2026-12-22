"use client";

import { useState } from "react";
import { ProductGallery } from "./gallery";
import { AddToCart } from "./add-to-cart";

type V = { id: string; size: string; color: string; stock: number };

/** Relie la galerie au choix de couleur : si le produit a autant d'images que de couleurs,
 *  la n-ième image correspond à la n-ième couleur. */
export function ProductView({ product, images, variants, children }: {
  product: { slug: string; name: string; price: number };
  images: string[];
  variants: V[];
  children: React.ReactNode;
}) {
  const colors = [...new Set(variants.map((v) => v.color))];
  const linked = colors.length > 1 && images.length === colors.length;
  const imageFor = (c: string) => (linked ? images[colors.indexOf(c)] : images[0]);
  const first = variants.find((v) => v.stock > 0) ?? variants[0];
  const [index, setIndex] = useState(linked && first ? colors.indexOf(first.color) : 0);

  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-16">
      <ProductGallery images={images} name={product.name} index={index} onIndex={setIndex} />
      <div>
        {children}
        <AddToCart
          product={{ ...product, image: images[0] }}
          variants={variants}
          imageFor={imageFor}
          onColor={(c) => linked && setIndex(colors.indexOf(c))}
        />
        <ul className="mt-10 space-y-3 border-t border-stone-300/70 pt-6 text-sm text-stone-600">
          <li className="flex gap-3"><span className="text-or">—</span>Garantie et certificat d&apos;authenticité</li>
          <li className="flex gap-3"><span className="text-or">—</span>Livré dans son écrin, prêt à offrir</li>
          <li className="flex gap-3"><span className="text-or">—</span>Livraison sécurisée et suivie</li>
          <li className="flex gap-3"><span className="text-or">—</span>Mobile Money, carte ou paiement à la livraison</li>
        </ul>
      </div>
    </div>
  );
}
