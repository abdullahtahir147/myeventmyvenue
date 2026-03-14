"use client";

import { useShortlist } from "./shortlist-provider";

export function ShortlistButton({
  venueId,
  size = "sm",
}: {
  venueId: string;
  size?: "sm" | "md";
}) {
  const { toggle, has } = useShortlist();
  const saved = has(venueId);

  const sizeClasses =
    size === "md"
      ? "px-4 py-2 text-sm gap-2"
      : "px-2 py-1 text-xs gap-1";

  return (
    <button
      onClick={(e) => {
        e.preventDefault(); // don't navigate if inside a Link
        e.stopPropagation();
        toggle(venueId);
      }}
      className={`inline-flex items-center rounded-lg border transition-colors ${sizeClasses} ${
        saved
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700"
      }`}
      aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
    >
      <svg
        className={size === "md" ? "w-4 h-4" : "w-3.5 h-3.5"}
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
      {saved ? "Saved" : "Save"}
    </button>
  );
}
