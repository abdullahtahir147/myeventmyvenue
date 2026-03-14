import { PriceLevel } from "@/types/venue";

const config: Record<PriceLevel, { label: string; color: string }> = {
  free: { label: "Free", color: "bg-green-50 text-green-700 border border-green-100" },
  budget: { label: "£", color: "bg-blue-50 text-blue-700 border border-blue-100" },
  mid: { label: "££", color: "bg-amber-50 text-amber-700 border border-amber-100" },
  premium: { label: "£££", color: "bg-purple-50 text-purple-700 border border-purple-100" },
};

export function PriceBadge({ level }: { level: PriceLevel }) {
  const { label, color } = config[level];
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${color}`}>
      {label}
    </span>
  );
}
