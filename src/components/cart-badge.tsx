"use client";

import Link from "next/link";
import { useCart } from "./cart-context";

export function CartBadge() {
  const { count, ready } = useCart();
  return (
    <Link href="/panier" className="relative inline-flex items-center gap-2 text-sm font-medium hover:opacity-70">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M6 7h12l-1 13H7L6 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      <span>Panier</span>
      {ready && count > 0 && (
        <span className="rounded-full bg-stone-900 px-2 py-0.5 text-xs text-white">{count}</span>
      )}
    </Link>
  );
}
