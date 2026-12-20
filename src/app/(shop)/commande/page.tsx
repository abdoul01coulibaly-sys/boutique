import { stripeEnabled } from "@/lib/stripe";
import { CheckoutForm } from "./checkout-form";

export const metadata = { title: "Commande" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ annule?: string }> }) {
  const { annule } = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl">Commande</h1>
      {annule && (
        <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Le paiement a été interrompu. Votre panier est conservé : vous pouvez réessayer.
        </p>
      )}
      <CheckoutForm stripeEnabled={stripeEnabled} />
    </div>
  );
}
