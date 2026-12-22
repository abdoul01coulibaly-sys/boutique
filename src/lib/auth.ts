import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 12; // 12 h

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET doit faire au moins 16 caractères");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export const WEAK_PASSWORDS = ["changez-moi", "admin", "password", "motdepasse"];

export function adminConfigProblem(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return "ADMIN_PASSWORD n'est pas défini.";
  if (process.env.NODE_ENV === "production" && (pw.length < 10 || WEAK_PASSWORDS.includes(pw))) {
    return "Le mot de passe d'administration est trop faible : choisissez un ADMIN_PASSWORD d'au moins 10 caractères.";
  }
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) return "SESSION_SECRET doit faire au moins 16 caractères.";
  return null;
}

export function checkPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || adminConfigProblem()) return false;
  return safeEqual(sign(password), sign(expected));
}

export async function createSession() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [expires, sig] = raw.split(".");
  if (!expires || !sig || !safeEqual(sig, sign(expires))) return false;
  return Number(expires) > Date.now();
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/connexion");
}
