"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { ProductImage } from "@/components/product-image";
import { formatPrice, shippingFor, FREE_SHIPPING_FROM } from "@/lib/config";
import { variantLabel } from "@/lib/variant-label";

export default function CartPage() {
  const { items, subtotal, setQuantity, remove, ready } = useCart();
  const shipping = shippingFor(subtotal);

  if (!ready) return <div className="mx-auto max-w-6xl px-4 py-10" />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl">Votre panier est vide</h1>
        <Link href="/boutique" className="btn mt-8">Continuer mes achats</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-5xl">Votre panier</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-stone-200 border-y border-stone-200">
          {items.map((i) => (
            <li key={i.variantId} className="flex gap-4 py-5">
              <Link href={`/produit/${i.slug}`} className="h-28 w-22 shrink-0 overflow-hidden bg-sable">
                <ProductImage src={i.image} alt={i.name} className="h-full w-full" />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-4">
                  <div>
                    <Link href={`/produit/${i.slug}`} className="font-medium hover:underline">{i.name}</Link>
                    <p className="text-sm text-stone-500">{variantLabel(i.color, i.size)}</p>
                  </div>
                  <p className="text-sm font-medium">{formatPrice(i.price * i.quantity)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-md border border-stone-300 bg-white text-sm">
                    <button className="px-3 py-1" onClick={() => setQuantity(i.variantId, i.quantity - 1)} aria-label="Moins">−</button>
                    <span className="w-6 text-center">{i.quantity}</span>
                    <button className="px-3 py-1" onClick={() => setQuantity(i.variantId, i.quantity + 1)} aria-label="Plus">+</button>
                  </div>
                  <button className="text-sm text-stone-500 underline" onClick={() => remove(i.variantId)}>Retirer</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="h-fit bg-white p-6 ring-1 ring-stone-200">
          <h2 className="font-medium">Récapitulatif</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Livraison</dt><dd>{shipping === 0 ? "Offerte" : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
          </dl>
          {shipping > 0 && FREE_SHIPPING_FROM > 0 && (
            <p className="mt-3 text-xs text-stone-500">Plus que {formatPrice(FREE_SHIPPING_FROM - subtotal)} pour la livraison offerte.</p>
          )}
          <Link href="/commande" className="btn mt-6 w-full">Passer la commande</Link>
        </aside>
      </div>
    </div>
  );
}
