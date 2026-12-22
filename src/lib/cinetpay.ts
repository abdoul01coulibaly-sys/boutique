import "server-only";
import { randomBytes, timingSafeEqual } from "crypto";
import { CURRENCY, SITE_URL } from "./config";

/**
 * Client minimal de l'API REST CinetPay (v1), d'après le SDK officiel cinetpay-php-sdk 3.x.
 * Un compte CinetPay correspond à un pays : la devise de la boutique doit être celle du compte.
 */

const SUPPORTED = ["XOF", "XAF", "GNF", "CDF"];

export const cinetpayEnabled = Boolean(
  process.env.CINETPAY_API_KEY && process.env.CINETPAY_API_PASSWORD && SUPPORTED.includes(CURRENCY),
);

function baseUrl() {
  if (process.env.CINETPAY_BASE_URL) return process.env.CINETPAY_BASE_URL.replace(/\/$/, "");
  return process.env.CINETPAY_ENV === "production" ? "https://api.cinetpay.co" : "https://api.cinetpay.net";
}

export class CinetPayError extends Error {
  constructor(message: string, public httpStatus?: number, public apiStatus?: string) {
    super(message);
  }
}

type Json = Record<string, unknown>;

async function call(method: "GET" | "POST", path: string, body?: Json, token?: string): Promise<{ status: number; data: Json }> {
  let res: Response;
  try {
    res = await fetch(baseUrl() + path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
  } catch (e) {
    throw new CinetPayError(`CinetPay injoignable : ${(e as Error).message}`);
  }
  let data: Json = {};
  const text = await res.text();
  if (text) {
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed;
    } catch {
      throw new CinetPayError("Réponse CinetPay illisible", res.status);
    }
  }
  return { status: res.status, data };
}

const str = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const errMessage = (d: Json, fallback: string) => str(d.description) || str(d.message) || str(d.status) || fallback;
const AUTH_ERRORS = ["INVALID_CREDENTIALS", "INVALID_TOKEN", "EXPIRED_TOKEN"];

// Jeton d'accès gardé en mémoire tant que l'instance vit (renouvelé 30 s avant expiration)
let cached: { token: string; expiresAt: number } | null = null;

async function getToken(force = false): Promise<string> {
  if (!force && cached && Date.now() < cached.expiresAt) return cached.token;
  cached = null;
  const { status, data } = await call("POST", "/v1/oauth/login", {
    api_key: process.env.CINETPAY_API_KEY,
    api_password: process.env.CINETPAY_API_PASSWORD,
  });
  const nested = (data.data && typeof data.data === "object" ? data.data : {}) as Json;
  const token = str(data.access_token) || str(nested.token);
  if (status < 200 || status >= 300 || !token) {
    throw new CinetPayError(`Connexion à CinetPay refusée : ${errMessage(data, "identifiants invalides")}`, status, str(data.status));
  }
  const expiresIn = Number(data.expires_in ?? nested.expires_in ?? 300) || 300;
  cached = { token, expiresAt: Date.now() + Math.max(0, expiresIn - 30) * 1000 };
  return token;
}

async function authed(method: "GET" | "POST", path: string, body?: Json): Promise<Json> {
  let res = await call(method, path, body, await getToken());
  if (res.status === 401 || AUTH_ERRORS.includes(str(res.data.status))) {
    res = await call(method, path, body, await getToken(true));
  }
  if (res.status < 200 || res.status >= 300) {
    throw new CinetPayError(errMessage(res.data, `Erreur CinetPay ${res.status}`), res.status, str(res.data.status));
  }
  return res.data;
}

/** Identifiant unique de 30 caractères maximum, exigé par CinetPay. */
export function newMerchantTransactionId(orderNumber: number) {
  return `CMD${orderNumber}-${randomBytes(6).toString("hex")}`;
}

function splitName(full: string): { first: string; last: string } {
  const parts = full.trim().split(/\s+/);
  let first = parts[0] ?? "";
  let last = parts.slice(1).join(" ");
  if (first.length < 2) first = full.trim();
  if (last.length < 2) last = first;
  return { first: first.slice(0, 255), last: last.slice(0, 255) };
}

export async function createPayment(input: {
  merchantTransactionId: string;
  orderId: string;
  orderNumber: number;
  amount: number;
  name: string;
  email: string;
}): Promise<{ paymentUrl: string; notifyToken: string | null; transactionId: string }> {
  const { first, last } = splitName(input.name);
  const urls = {
    success_url: `${SITE_URL}/commande/confirmation/${input.orderId}?paiement=ok`,
    failed_url: `${SITE_URL}/commande?annule=${input.orderId}`,
    notify_url: `${SITE_URL}/api/cinetpay/notify`,
  };
  for (const [k, v] of Object.entries(urls)) {
    if (v.length > 120) throw new CinetPayError(`L'adresse ${k} dépasse 120 caractères : utilisez un nom de domaine plus court.`);
  }
  const data = await authed("POST", "/v1/payment", {
    currency: CURRENCY,
    merchant_transaction_id: input.merchantTransactionId,
    amount: input.amount,
    ...urls,
    lang: "fr",
    designation: `Commande n° ${input.orderNumber}`,
    client_first_name: first,
    client_last_name: last,
    client_email: input.email,
    direct_pay: false,
  });
  const paymentUrl = str(data.payment_url);
  if (!paymentUrl) throw new CinetPayError(errMessage(data, "CinetPay n'a pas renvoyé de page de paiement"), 200, str(data.status));
  return { paymentUrl, notifyToken: str(data.notify_token) || null, transactionId: str(data.transaction_id) };
}

export type PaymentCheck = { status: string; merchantTransactionId: string; transactionId: string };

/** Statut officiel d'un paiement, demandé directement à CinetPay (seule source fiable). */
export async function getPayment(merchantTransactionId: string): Promise<PaymentCheck> {
  const data = await authed("GET", `/v1/payment/${encodeURIComponent(merchantTransactionId)}`);
  return {
    status: str(data.status),
    merchantTransactionId: str(data.merchant_transaction_id),
    transactionId: str(data.transaction_id),
  };
}

/** Statuts définitifs d'échec : la commande peut être annulée et le stock libéré. */
export const FAILED_STATUSES = ["FAILED", "EXPIRED"];

export function tokensMatch(received: string, expected: string) {
  if (!received || !expected) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
