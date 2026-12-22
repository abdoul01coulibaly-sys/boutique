import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { tokensMatch } from "@/lib/cinetpay";
import { syncMobilePayment } from "@/lib/orders";

/**
 * Notification CinetPay. Elle ne sert que de signal : le statut qu'elle contient est ignoré,
 * et le vrai statut est redemandé à l'API CinetPay (règle de sécurité du SDK officiel).
 */
export async function POST(req: Request) {
  let payload: Record<string, unknown> = {};
  const raw = await req.text();
  try {
    payload = JSON.parse(raw);
  } catch {
    payload = Object.fromEntries(new URLSearchParams(raw));
  }
  const ref = typeof payload.merchant_transaction_id === "string" ? payload.merchant_transaction_id : "";
  const token = typeof payload.notify_token === "string" ? payload.notify_token : "";
  if (!ref || !token) return NextResponse.json({ error: "Notification incomplète" }, { status: 400 });

  const order = await db.order.findUnique({ where: { paymentRef: ref }, select: { id: true, paymentToken: true } });
  if (!order) return NextResponse.json({ error: "Commande inconnue" }, { status: 404 });
  if (!tokensMatch(token, order.paymentToken ?? "")) {
    return NextResponse.json({ error: "Jeton invalide" }, { status: 401 });
  }

  try {
    const status = await syncMobilePayment(order.id);
    return NextResponse.json({ received: true, status });
  } catch (e) {
    console.error("Vérification CinetPay :", e);
    // Code d'erreur : CinetPay renverra la notification plus tard
    return NextResponse.json({ error: "Vérification impossible" }, { status: 502 });
  }
}

/** Certains services testent l'adresse de notification avec un GET. */
export function GET() {
  return NextResponse.json({ ok: true });
}
