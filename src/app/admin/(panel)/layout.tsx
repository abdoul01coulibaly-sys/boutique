import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/admin-actions";
import { SHOP_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <Link href="/admin" className="truncate font-serif text-lg">{SHOP_NAME} · Admin</Link>
            <div className="flex shrink-0 items-center gap-4 text-sm">
              <Link href="/" target="_blank" className="hover:underline">Boutique ↗</Link>
              <form action={logout}><button className="text-stone-500 hover:underline">Déconnexion</button></form>
            </div>
          </div>
          <nav className="-mx-4 mt-2 flex gap-1 overflow-x-auto whitespace-nowrap px-4 text-sm">
            <Link href="/admin" className="rounded-md px-3 py-1.5 hover:bg-stone-100">Tableau de bord</Link>
            <Link href="/admin/commandes" className="rounded-md px-3 py-1.5 hover:bg-stone-100">Commandes</Link>
            <Link href="/admin/produits" className="rounded-md px-3 py-1.5 hover:bg-stone-100">Produits</Link>
            <Link href="/admin/categories" className="rounded-md px-3 py-1.5 hover:bg-stone-100">Catégories</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
