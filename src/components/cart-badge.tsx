"use client";

import Link from "next/link";
import { useCart } from "./cart-context";

export function CartBadge() {
  const { count, ready } = useCart();
  return (
    <Link href="/panier" className="relative inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] hover:text-or-clair" aria-label="Panier">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
        <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      <span className="hidden sm:inline">Panier</span>
      {ready && count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-or px-1 text-[10px] font-semibold text-noir sm:static">{count}</span>
      )}
    </Link>
  );
}
