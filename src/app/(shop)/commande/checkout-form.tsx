"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { placeOrder, type CheckoutState } from "@/lib/checkout";
import { formatPrice, shippingFor } from "@/lib/config";

function Field({ name, label, type = "text", errors, required = true, autoComplete, className = "" }: {
  name: string; label: string; type?: string; errors?: Record<string, string>; required?: boolean; autoComplete?: string; className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}{required && " *"}</label>
      <input id={name} name={name} type={type} required={required} autoComplete={autoComplete} className="input" />
      {errors?.[name] && <p className="mt-1 text-xs text-rose-700">{errors[name]}</p>}
    </div>
  );
}

export function CheckoutForm({ stripeEnabled, mobileEnabled, transferAccounts }: {
  stripeEnabled: boolean;
  mobileEnabled: boolean;
  transferAccounts: { operator: string; number: string }[];
}) {
  const transferEnabled = transferAccounts.length > 0;
  const defaultMethod = mobileEnabled ? "mobile" : transferEnabled ? "transfert" : stripeEnabled ? "stripe" : "livraison";
  const { items, subtotal, ready } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const shipping = shippingFor(subtotal);

  if (ready && items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-stone-600">Votre panier est vide.</p>
        <Link href="/boutique" className="btn mt-6">Voir la boutique</Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })))} />
      <div className="space-y-8">
        <section>
          <h2 className="mb-4 font-medium">Coordonnées</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="email" label="E-mail" type="email" autoComplete="email" errors={state.fieldErrors} />
            <Field name="phone" label="Téléphone" type="tel" autoComplete="tel" required={false} errors={state.fieldErrors} />
          </div>
        </section>
        <section>
          <h2 className="mb-4 font-medium">Adresse de livraison</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label="Nom complet" autoComplete="name" errors={state.fieldErrors} className="sm:col-span-2" />
            <Field name="address" label="Adresse" autoComplete="street-address" errors={state.fieldErrors} className="sm:col-span-2" />
            <Field name="postalCode" label="Code postal" autoComplete="postal-code" errors={state.fieldErrors} />
            <Field name="city" label="Ville" autoComplete="address-level2" errors={state.fieldErrors} />
            <Field name="country" label="Pays" autoComplete="country-name" errors={state.fieldErrors} className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="label">Instructions de livraison</label>
              <textarea id="notes" name="notes" rows={2} className="input" />
            </div>
          </div>
        </section>
        <section>
          <h2 className="mb-4 font-medium">Paiement</h2>
          <div className="space-y-3">
            {mobileEnabled && (
              <label className="flex cursor-pointer items-center gap-3 rounded-md border border-stone-300 bg-white p-4 has-[:checked]:border-stone-900">
                <input type="radio" name="paymentMethod" value="mobile" defaultChecked={defaultMethod === "mobile"} />
                <span><span className="font-medium">Mobile Money</span><br /><span className="text-sm text-stone-500">Orange Money, MTN, Moov, Wave… ou carte bancaire, via CinetPay</span></span>
              </label>
            )}
            {transferEnabled && (
              <label className="flex cursor-pointer items-center gap-3 rounded-md border border-stone-300 bg-white p-4 has-[:checked]:border-stone-900">
                <input type="radio" name="paymentMethod" value="transfert" defaultChecked={defaultMethod === "transfert"} />
                <span>
                  <span className="font-medium">Mobile Money</span><br />
                  <span className="text-sm text-stone-500">
                    {transferAccounts.map((a) => a.operator).join(", ")} : vous envoyez le montant à notre numéro, puis vous indiquez la référence du transfert.
                  </span>
                </span>
              </label>
            )}
            {stripeEnabled && (
              <label className="flex cursor-pointer items-center gap-3 rounded-md border border-stone-300 bg-white p-4 has-[:checked]:border-stone-900">
                <input type="radio" name="paymentMethod" value="stripe" defaultChecked={defaultMethod === "stripe"} />
                <span><span className="font-medium">Carte bancaire</span><br /><span className="text-sm text-stone-500">Paiement sécurisé par Stripe</span></span>
              </label>
            )}
            <label className="flex cursor-pointer items-center gap-3 rounded-md border border-stone-300 bg-white p-4 has-[:checked]:border-stone-900">
              <input type="radio" name="paymentMethod" value="livraison" defaultChecked={defaultMethod === "livraison"} />
              <span><span className="font-medium">Paiement à la livraison</span><br /><span className="text-sm text-stone-500">Réglez à la réception de votre colis</span></span>
            </label>
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
        <h2 className="font-medium">Votre commande</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.variantId} className="flex justify-between gap-3">
              <span>{i.quantity} × {i.name}<br /><span className="text-stone-500">{i.color} · {i.size}</span></span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Livraison</dt><dd>{shipping === 0 ? "Offerte" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
        </dl>
        {state.error && <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{state.error}</p>}
        <button className="btn mt-6 w-full" disabled={pending || !ready}>
          {pending ? "Traitement…" : "Confirmer la commande"}
        </button>
      </aside>
    </form>
  );
}
