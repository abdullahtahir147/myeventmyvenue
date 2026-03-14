"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { filterVenues } from "@/data";
import { VenueCard } from "@/components/venue-card";
import { VenueFilters as VenueFilterType } from "@/types/venue";

export function VenueGrid() {
  const searchParams = useSearchParams();

  const venues = useMemo(() => {
    const filters: VenueFilterType = {
      search: searchParams.get("search") ?? undefined,
      area: (searchParams.get("area") as VenueFilterType["area"]) ?? undefined,
      capacity: searchParams.get("capacity")
        ? Number(searchParams.get("capacity"))
        : undefined,
      priceLevel: (searchParams.get("priceLevel") as VenueFilterType["priceLevel"]) ?? undefined,
      eventType: (searchParams.get("eventType") as VenueFilterType["eventType"]) ?? undefined,
      sort: (searchParams.get("sort") as VenueFilterType["sort"]) ?? undefined,
    };
    return filterVenues(filters);
  }, [searchParams]);

  if (venues.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 text-lg">No venues match your filters</p>
        <p className="text-gray-300 text-sm mt-1">Try adjusting your search or clearing filters</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-400 mb-4">
        {venues.length} venue{venues.length !== 1 ? "s" : ""} found
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {venues.map((venue) => (
          <VenueCard key={venue.id} venue={venue} />
        ))}
      </div>
    </div>
  );
}
