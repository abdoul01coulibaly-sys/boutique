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
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6 text-sm">
            <Link href="/admin" className="font-serif text-lg">{SHOP_NAME} · Admin</Link>
            <Link href="/admin/commandes" className="hover:underline">Commandes</Link>
            <Link href="/admin/produits" className="hover:underline">Produits</Link>
            <Link href="/admin/categories" className="hover:underline">Catégories</Link>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" target="_blank" className="hover:underline">Voir la boutique ↗</Link>
            <form action={logout}><button className="text-stone-500 hover:underline">Déconnexion</button></form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
