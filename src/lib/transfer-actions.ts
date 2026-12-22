"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { mobileAccounts } from "./transfer";

const schema = z.object({
  orderId: z.string().min(10).max(40),
  operator: z.string().trim().min(1, "Choisissez l'opérateur utilisé"),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9 ().-]{8,20}$/, "Numéro de téléphone invalide"),
  reference: z.string().trim().min(4, "Référence trop courte").max(60, "Référence trop longue"),
});

export type TransferState = { error?: string; ok?: boolean };

/** Le client indique qu'il a envoyé l'argent, avec la référence reçue par SMS. */
export async function declareTransfer(_prev: TransferState, formData: FormData): Promise<TransferState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!mobileAccounts().some((a) => a.operator === d.operator)) return { error: "Opérateur inconnu" };

  const res = await db.order.updateMany({
    where: { id: d.orderId, paymentMethod: "transfert", status: "en_attente" },
    data: { transferOperator: d.operator, transferPhone: d.phone, transferRef: d.reference, transferAt: new Date() },
  });
  if (res.count === 0) return { error: "Cette commande ne peut plus être modifiée." };
  revalidatePath(`/commande/confirmation/${d.orderId}`);
  return { ok: true };
}
