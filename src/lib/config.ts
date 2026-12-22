export const SHOP_NAME = process.env.NEXT_PUBLIC_SHOP_NAME || "Ma Boutique";
export const CURRENCY = (process.env.NEXT_PUBLIC_CURRENCY || "CAD").toUpperCase();
export const LOCALE = process.env.NEXT_PUBLIC_LOCALE || "fr-CA";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000";

/** Nombre de décimales de la devise (2 pour CAD/CHF, 0 pour XOF/XAF...). */
export const CURRENCY_DECIMALS =
  new Intl.NumberFormat("en", { style: "currency", currency: CURRENCY }).resolvedOptions()
    .maximumFractionDigits ?? 2;

const FACTOR = 10 ** CURRENCY_DECIMALS;

/** Convertit un montant saisi (ex. "49.90") en unités mineures (4990). */
export function toMinor(major: number | string): number {
  const n = typeof major === "string" ? Number(major.replace(",", ".")) : major;
  return Math.round(n * FACTOR);
}

/** Convertit des unités mineures en montant principal. */
export function toMajor(minor: number): number {
  return minor / FACTOR;
}

export function formatPrice(minor: number): string {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY }).format(
    toMajor(minor),
  );
}

export function formatDate(d: Date | string): string {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(d),
  );
}

export const SHIPPING_FLAT = toMinor(process.env.NEXT_PUBLIC_SHIPPING_FLAT || "0");
export const FREE_SHIPPING_FROM = toMinor(process.env.NEXT_PUBLIC_FREE_SHIPPING_FROM || "0");

export function shippingFor(subtotal: number): number {
  if (subtotal === 0) return 0;
  if (FREE_SHIPPING_FROM > 0 && subtotal >= FREE_SHIPPING_FROM) return 0;
  return SHIPPING_FLAT;
}

export const ORDER_STATUSES: Record<string, { label: string; className: string }> = {
  en_attente: { label: "En attente", className: "bg-amber-100 text-amber-800" },
  payee: { label: "Payée", className: "bg-emerald-100 text-emerald-800" },
  expediee: { label: "Expédiée", className: "bg-sky-100 text-sky-800" },
  livree: { label: "Livrée", className: "bg-stone-200 text-stone-800" },
  annulee: { label: "Annulée", className: "bg-rose-100 text-rose-800" },
};

export const PAYMENT_LABELS: Record<string, string> = {
  mobile: "Mobile Money (CinetPay)",
  transfert: "Transfert Mobile Money",
  stripe: "Carte (Stripe)",
  livraison: "À la livraison",
};
