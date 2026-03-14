"use client";

import Link from "next/link";
import { useShortlist } from "@/components/shortlist-provider";
import { useCompare } from "@/components/compare-provider";
import { CompareButton } from "@/components/compare-button";
import { getVenuesByIds } from "@/data";
import { VenueCard } from "@/components/venue-card";

export default function ShortlistPage() {
  const { ids, clear, count } = useShortlist();
  const { count: compareCount } = useCompare();
  const venues = getVenuesByIds(ids);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Shortlist</h1>
          <p className="text-gray-500 text-sm mt-1">
            {count > 0 ? `${count} venue${count !== 1 ? "s" : ""} saved` : "No venues saved yet"}
          </p>
        </div>
        {count > 0 && (
          <button
            onClick={clear}
            className="text-sm text-red-500 hover:text-red-700 underline underline-offset-2"
          >
            Clear all
          </button>
        )}
      </div>

      {venues.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-4xl mb-4">{"\uD83D\uDC9B"}</div>
          <p className="text-gray-400 text-lg mb-2">Your shortlist is empty</p>
          <p className="text-gray-300 text-sm mb-6">
            Save venues while browsing to compare them later
          </p>
          <Link
            href="/venues"
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Browse venues
          </Link>
        </div>
      ) : (
        <div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {venues.map((venue) => (
              <div key={venue.id} className="relative">
                <VenueCard venue={venue} />
                <div className="absolute top-2 left-2 z-10">
                  <CompareButton venueId={venue.id} />
                </div>
              </div>
            ))}
          </div>

          {/* Floating compare bar */}
          {compareCount > 0 && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
              <Link
                href="/compare"
                className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-full shadow-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M3 12h18M3 18h18" />
                </svg>
                Compare {compareCount} venue{compareCount !== 1 ? "s" : ""} {"\u2192"}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
