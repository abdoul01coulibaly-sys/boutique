"use client";

import { startTransition, useActionState, useState } from "react";
import { declareTransfer, type TransferState } from "@/lib/transfer-actions";

type Account = { operator: string; number: string };

export function TransferBox({ orderId, amount, accounts, holder, declared }: {
  orderId: string;
  amount: string;
  accounts: Account[];
  holder: string;
  declared: { operator: string; phone: string; reference: string } | null;
}) {
  const [state, action, pending] = useActionState<TransferState, FormData>(declareTransfer, {});
  const [operator, setOperator] = useState(declared?.operator ?? accounts[0]?.operator ?? "");
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const done = state.ok || declared;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s/g, ""));
      setCopied(text);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  };

  return (
    <div className="mt-8 rounded-xl bg-white p-6 ring-1 ring-stone-200">
      <h2 className="font-medium">Payer par Mobile Money</h2>
      <ol className="mt-4 space-y-4 text-sm">
        <li>
          <p><span className="font-semibold">1.</span> Envoyez exactement <span className="font-semibold">{amount}</span> à l&apos;un de ces numéros :</p>
          <ul className="mt-2 space-y-2">
            {accounts.map((a) => (
              <li key={a.operator} className="flex items-center justify-between gap-3 rounded-md bg-stone-50 px-3 py-2">
                <span><span className="font-medium">{a.operator}</span><br /><span className="tabular-nums">{a.number}</span></span>
                <button type="button" onClick={() => copy(a.number)} className="btn-outline px-3 py-1 text-xs">
                  {copied === a.number ? "Copié ✓" : "Copier"}
                </button>
              </li>
            ))}
          </ul>
          {holder && <p className="mt-2 text-stone-500">Titulaire du compte : <span className="font-medium text-stone-700">{holder}</span></p>}
        </li>
        <li>
          <p><span className="font-semibold">2.</span> Indiquez ci-dessous la référence du transfert, reçue par SMS.</p>
        </li>
      </ol>

      {done ? (
        <p className="mt-5 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
          Merci ! Votre transfert a bien été signalé. Nous vérifions sa réception et confirmons votre commande au plus vite.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startTransition(() => action(fd));
          }}
          className="mt-5 space-y-3"
        >
          <input type="hidden" name="orderId" value={orderId} />
          <div>
            <label className="label" htmlFor="operator">Opérateur utilisé</label>
            <select id="operator" name="operator" value={operator} onChange={(e) => setOperator(e.target.value)} className="input">
              {accounts.map((a) => <option key={a.operator} value={a.operator}>{a.operator}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="phone">Numéro qui a envoyé l&apos;argent</label>
            <input id="phone" name="phone" type="tel" inputMode="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+225 07 00 00 00 00" />
          </div>
          <div>
            <label className="label" htmlFor="reference">Référence du transfert (dans le SMS)</label>
            <input id="reference" name="reference" required value={reference} onChange={(e) => setReference(e.target.value)} className="input" autoCapitalize="characters" />
          </div>
          {state.error && <p className="text-sm text-rose-700">{state.error}</p>}
          <button className="btn w-full" disabled={pending}>{pending ? "Envoi…" : "J'ai payé : envoyer la référence"}</button>
        </form>
      )}
      <p className="mt-4 text-xs text-stone-500">Gardez cette page dans vos favoris : son adresse permet de suivre votre commande.</p>
    </div>
  );
}
