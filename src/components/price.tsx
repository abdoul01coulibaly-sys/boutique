import { formatPrice } from "@/lib/config";

export function Price({ amount, compareAt, className = "" }: { amount: number; compareAt?: number | null; className?: string }) {
  return (
    <span className={className}>
      {compareAt && compareAt > amount ? (
        <>
          <span className="text-rose-700">{formatPrice(amount)}</span>{" "}
          <s className="text-stone-400">{formatPrice(compareAt)}</s>
        </>
      ) : (
        formatPrice(amount)
      )}
    </span>
  );
}
