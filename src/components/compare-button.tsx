"use client";

import { useCompare } from "./compare-provider";

interface CompareButtonProps {
  venueId: string;
}

export function CompareButton({ venueId }: CompareButtonProps) {
  const { toggle, has, isFull } = useCompare();
  const isAdded = has(venueId);
  const disabled = !isAdded && isFull;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) toggle(venueId);
      }}
      disabled={disabled}
      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
        isAdded
          ? "bg-indigo-600 text-white border-indigo-600"
          : disabled
            ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed"
            : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
      }`}
      title={disabled ? "Remove a venue first (max 4)" : isAdded ? "Remove from comparison" : "Add to comparison"}
    >
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M3 12h18M3 18h18" />
      </svg>
      {isAdded ? "Added" : "Compare"}
    </button>
  );
}
