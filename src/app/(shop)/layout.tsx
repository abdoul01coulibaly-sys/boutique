import Link from "next/link";
import { CartProvider } from "@/components/cart-context";
import { CartBadge } from "@/components/cart-badge";
import { SHOP_NAME, FREE_SHIPPING_FROM, formatPrice } from "@/lib/config";

const NAV = [
  { href: "/boutique?categorie=montres", label: "Montres" },
  { href: "/boutique?categorie=bagues", label: "Bagues" },
  { href: "/boutique?categorie=colliers", label: "Colliers" },
  { href: "/boutique?categorie=bracelets", label: "Bracelets" },
  { href: "/boutique?categorie=boucles-d-oreilles", label: "Boucles d'oreilles" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <div className="bg-noir px-4 py-2 text-center text-[9px] uppercase tracking-[0.15em] text-or-clair sm:text-[10px] sm:tracking-[0.3em]">
          {FREE_SHIPPING_FROM > 0 ? `Livraison offerte dès ${formatPrice(FREE_SHIPPING_FROM)} · ` : ""}Écrin cadeau offert
        </div>
        <header className="sticky top-0 z-30 border-b border-white/10 bg-noir/95 text-ivoire backdrop-blur">
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 py-4 sm:px-6">
            <Link href="/boutique" className="text-[11px] uppercase tracking-[0.2em] hover:text-or-clair"><span className="hidden sm:inline">Collections</span><svg className="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-label="Collections"><path d="M4 7h16M4 12h16M4 17h16" /></svg></Link>
            <Link href="/" className="whitespace-nowrap text-center font-serif text-xl uppercase tracking-[0.15em] sm:text-3xl sm:tracking-[0.25em]">{SHOP_NAME}</Link>
            <div className="flex justify-end"><CartBadge /></div>
          </div>
          <nav className="mx-auto flex max-w-7xl gap-6 overflow-x-auto whitespace-nowrap px-4 pb-3 text-[11px] uppercase tracking-[0.2em] text-stone-300 sm:justify-center sm:gap-10 sm:px-6">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-or-clair">{n.label}</Link>)}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 bg-noir text-stone-400">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 text-sm sm:grid-cols-4">
            <div className="sm:col-span-2">
              <p className="font-serif text-2xl uppercase tracking-[0.25em] text-ivoire">{SHOP_NAME}</p>
              <p className="mt-4 max-w-sm leading-relaxed">Montres et bijoux choisis pour leur élégance et leur qualité, livrés dans leur écrin.</p>
            </div>
            <div className="space-y-2">
              <p className="surtitre">Collections</p>
              {NAV.map((n) => <Link key={n.href} href={n.href} className="block hover:text-ivoire">{n.label}</Link>)}
            </div>
            <div className="space-y-2">
              <p className="surtitre">Services</p>
              <p>Garantie sur chaque pièce</p>
              <p>Écrin cadeau offert</p>
              <p>Livraison sécurisée</p>
              <p>Mobile Money, carte ou paiement à la livraison</p>
            </div>
          </div>
          <p className="border-t border-white/10 py-6 text-center text-[11px] uppercase tracking-[0.25em] text-stone-500">© {new Date().getFullYear()} {SHOP_NAME}</p>
        </footer>
      </div>
    </CartProvider>
  );
}
