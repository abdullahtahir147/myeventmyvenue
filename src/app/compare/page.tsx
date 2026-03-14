"use client";

import Link from "next/link";
import { useCompare } from "@/components/compare-provider";
import { getVenuesByIds } from "@/data";
import { estimateEventCost } from "@/lib/event-estimator";
import { PriceBadge } from "@/components/price-badge";
import { BEST_FOR_LABELS } from "@/lib/constants";
import { Venue } from "@/types/venue";

/* ─── Pricing model display labels ──────────────────────────── */

const MODEL_LABELS: Record<string, string> = {
  minimum_spend: "Minimum spend",
  hire_fee: "Hire fee",
  per_person: "Per person",
  revenue_share: "Revenue share",
  free: "Free",
};

/* ─── Helper: boolean / string / missing display ────────────── */

function DetailCell({ value }: { value: boolean | string | undefined }) {
  if (value === undefined || value === null) {
    return <span className="text-gray-300">&ndash;</span>;
  }
  if (typeof value === "boolean") {
    return value ? (
      <span className="text-green-600 font-medium">Yes</span>
    ) : (
      <span className="text-gray-400">No</span>
    );
  }
  return <span className="text-gray-700">{value}</span>;
}

/* ─── Comparison row ────────────────────────────────────────── */

function Row({
  label,
  children,
  highlight,
}: {
  label: string;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <tr className={highlight ? "bg-gray-50/60" : ""}>
      <td className="py-3 pr-4 text-sm text-gray-500 font-medium whitespace-nowrap align-top">
        {label}
      </td>
      {children}
    </tr>
  );
}

/* ─── Section divider row ──────────────────────────────────── */

function SectionHeader({ label, colSpan }: { label: string; colSpan: number }) {
  return (
    <tr>
      <td colSpan={colSpan} className="pt-5 pb-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
      </td>
    </tr>
  );
}

/* ─── Main Page ─────────────────────────────────────────────── */

export default function ComparePage() {
  const { ids, toggle, clear, count } = useCompare();
  const venues = getVenuesByIds(ids);

  // Pre-compute estimates
  const estimates = venues.map((v) => estimateEventCost(v));
  const totalCols = venues.length + 1;

  if (count === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-medium text-indigo-600 mb-3 tracking-wide uppercase">Side-by-side</p>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-3">Compare Venues</h1>
        <p className="text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
          Add up to 4 venues from your search results or shortlist to compare them side by side.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/plan"
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            Get recommendations
          </Link>
          <Link
            href="/venues"
            className="border border-gray-200/80 text-gray-700 px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Browse venues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-sm font-medium text-indigo-600 mb-1 tracking-wide uppercase">Side-by-side</p>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Compare Venues</h1>
          <p className="text-gray-400 text-sm mt-1">
            {count} venue{count !== 1 ? "s" : ""} selected &middot; max 4
          </p>
        </div>
        <button
          onClick={clear}
          className="text-sm text-gray-400 hover:text-red-500 font-medium transition-colors"
        >
          Clear all
        </button>
      </div>

      <div className="overflow-x-auto -mx-4 px-4">
        <table className="w-full border-collapse min-w-[600px] bg-white rounded-2xl border border-gray-200/60">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="pb-4 pr-4 text-left w-36" />
              {venues.map((venue) => (
                <th key={venue.id} className="pb-4 px-3 text-left align-top min-w-[180px]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/venues/${venue.slug}`}
                        className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
                      >
                        {venue.name}
                      </Link>
                      <p className="text-xs text-gray-400 mt-0.5">{venue.area}</p>
                    </div>
                    <button
                      onClick={() => toggle(venue.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors shrink-0 mt-0.5"
                      title="Remove from comparison"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* ── Pricing section ── */}
            <SectionHeader label="Pricing" colSpan={totalCols} />

            <Row label="Price level">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 align-top">
                  <PriceBadge level={v.price_level} />
                </td>
              ))}
            </Row>

            <Row label="Estimated cost" highlight>
              {venues.map((v, i) => (
                <td key={v.id} className="py-3 px-3 align-top">
                  <span className="font-bold text-gray-900">
                    {estimates[i].estimatedCost !== null
                      ? `\u00A3${estimates[i].estimatedCost!.toLocaleString()}`
                      : "Contact venue"}
                  </span>
                </td>
              ))}
            </Row>

            <Row label="Pricing model">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm text-gray-700 align-top">
                  {v.pricing_model ? MODEL_LABELS[v.pricing_model] ?? v.pricing_model : "\u2013"}
                </td>
              ))}
            </Row>

            <Row label="Cost details" highlight>
              {venues.map((v, i) => (
                <td key={v.id} className="py-3 px-3 text-xs text-gray-500 align-top leading-relaxed">
                  {estimates[i].explanation}
                </td>
              ))}
            </Row>

            {/* ── Capacity & fit section ── */}
            <SectionHeader label="Capacity &amp; fit" colSpan={totalCols} />

            <Row label="Capacity">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm text-gray-700 align-top">
                  {v.capacity_min}&ndash;{v.capacity_max} guests
                </td>
              ))}
            </Row>

            <Row label="Best for" highlight>
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 align-top">
                  <div className="flex flex-wrap gap-1">
                    {v.best_for.map((b) => (
                      <span key={b} className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                        {BEST_FOR_LABELS[b]}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </Row>

            {/* ── Facilities section ── */}
            <SectionHeader label="Facilities" colSpan={totalCols} />

            <Row label="Nearest station">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.nearest_station} />
                </td>
              ))}
            </Row>

            <Row label="Private room" highlight>
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.private_room} />
                </td>
              ))}
            </Row>

            <Row label="Microphone">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.mic_available} />
                </td>
              ))}
            </Row>

            <Row label="AV equipment" highlight>
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.av_available} />
                </td>
              ))}
            </Row>

            <Row label="Wheelchair accessible">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.wheelchair_accessible} />
                </td>
              ))}
            </Row>

            <Row label="Late licence" highlight>
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.late_license} />
                </td>
              ))}
            </Row>

            <Row label="External catering">
              {venues.map((v) => (
                <td key={v.id} className="py-3 px-3 text-sm align-top">
                  <DetailCell value={v.details?.external_catering_allowed} />
                </td>
              ))}
            </Row>
          </tbody>
        </table>
      </div>
    </div>
  );
}
