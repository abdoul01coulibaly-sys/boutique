import Link from "next/link";
import { CartProvider } from "@/components/cart-context";
import { CartBadge } from "@/components/cart-badge";
import { SHOP_NAME, FREE_SHIPPING_FROM, formatPrice } from "@/lib/config";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <div className="bg-stone-900 py-2 text-center text-xs text-stone-100">
          {FREE_SHIPPING_FROM > 0 ? `Livraison offerte dès ${formatPrice(FREE_SHIPPING_FROM)} · ` : ""}Retours sous 30 jours
        </div>
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#fbfaf8]/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="font-serif text-2xl tracking-tight">{SHOP_NAME}</Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/boutique" className="hover:opacity-70">Boutique</Link>
              <Link href="/boutique?tri=nouveautes" className="hidden hover:opacity-70 sm:inline">Nouveautés</Link>
              <CartBadge />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-20 border-t border-stone-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-stone-600 sm:grid-cols-3">
            <div>
              <p className="font-serif text-lg text-stone-900">{SHOP_NAME}</p>
              <p className="mt-2">Pièces choisies avec soin, pensées pour durer.</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-stone-900">Aide</p>
              <p>Livraison et retours</p>
              <p>Guide des tailles</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-stone-900">Paiement sécurisé</p>
              <p>Mobile Money, carte bancaire ou paiement à la livraison</p>
            </div>
          </div>
          <p className="pb-6 text-center text-xs text-stone-400">© {new Date().getFullYear()} {SHOP_NAME}</p>
        </footer>
      </div>
    </CartProvider>
  );
}
