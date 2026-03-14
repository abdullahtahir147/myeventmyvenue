import Link from "next/link";
import { Venue } from "@/types/venue";
import { BEST_FOR_LABELS } from "@/lib/constants";
import { PriceBadge } from "./price-badge";
import { ShortlistButton } from "./shortlist-button";

export function VenueCard({ venue }: { venue: Venue }) {
  return (
    <Link
      href={`/venues/${venue.slug}`}
      className="group relative block bg-white border border-gray-200/60 rounded-2xl overflow-hidden hover:shadow-lg hover:border-gray-300/60 transition-all"
    >
      <div className="aspect-[16/10] bg-gray-50 flex items-center justify-center text-gray-300/80 relative">
        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <div className="absolute top-2 right-2">
          <ShortlistButton venueId={venue.id} />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
            {venue.name}
          </h3>
          <PriceBadge level={venue.price_level} />
        </div>
        <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
          <span>{venue.area}</span>
          <span className="text-gray-300">·</span>
          <span>{venue.capacity_min}–{venue.capacity_max} guests</span>
        </div>
        {/* best_for badges */}
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {venue.best_for.slice(0, 3).map((b) => (
            <span key={b} className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
              {BEST_FOR_LABELS[b]}
            </span>
          ))}
        </div>
        {/* standout note */}
        {venue.notes && (
          <p className="text-xs text-gray-400 mt-2 line-clamp-1 italic">{venue.notes}</p>
        )}
      </div>
    </Link>
  );
}
