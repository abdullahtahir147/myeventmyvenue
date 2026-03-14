import { Suspense } from "react";
import { VenueFilters } from "@/components/venue-filters";
import { VenueGrid } from "./venue-grid";

export const metadata = {
  title: "Browse Venues — MyEventMyVenue",
};

export default function VenuesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Browse Venues</h1>
      <p className="text-gray-500 text-sm mb-6">
        Discover event spaces across East London
      </p>

      <Suspense fallback={null}>
        <VenueFilters />
      </Suspense>

      {/* Map placeholder */}
      <div className="mt-6 mb-6 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-400">
        🗺 Map view coming soon
      </div>

      <Suspense fallback={<div className="text-gray-400 text-sm">Loading venues...</div>}>
        <VenueGrid />
      </Suspense>
    </div>
  );
}
