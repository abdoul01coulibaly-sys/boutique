import { ORDER_STATUSES } from "@/lib/config";

export function StatusBadge({ status }: { status: string }) {
  const s = ORDER_STATUSES[status] ?? { label: status, className: "bg-stone-100" };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}>{s.label}</span>;
}
