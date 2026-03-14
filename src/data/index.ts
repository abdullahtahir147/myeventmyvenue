import { PriceLevel, SortOption, Venue, VenueFilters } from "@/types/venue";
import { venues } from "./venues";

// Data access layer — swap this file to connect to a real DB later

const PRICE_ORDER: Record<PriceLevel, number> = { free: 0, budget: 1, mid: 2, premium: 3 };

export function getAllVenues(): Venue[] {
  return venues;
}

export function getVenueBySlug(slug: string): Venue | undefined {
  return venues.find((v) => v.slug === slug);
}

export function getVenuesByIds(ids: string[]): Venue[] {
  const idSet = new Set(ids);
  return venues.filter((v) => idSet.has(v.id));
}

function sortVenues(list: Venue[], sort: SortOption = "best-fit"): Venue[] {
  const sorted = [...list];
  switch (sort) {
    case "lowest-price":
      return sorted.sort((a, b) => PRICE_ORDER[a.price_level] - PRICE_ORDER[b.price_level]);
    case "highest-capacity":
      return sorted.sort((a, b) => b.capacity_max - a.capacity_max);
    case "name-az":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "best-fit":
    default:
      return sorted; // seed order acts as curated default
  }
}

export function filterVenues(filters: VenueFilters): Venue[] {
  let result: Venue[] = venues;

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.notes.toLowerCase().includes(q)
    );
  }

  if (filters.area) {
    result = result.filter((v) => v.area === filters.area);
  }

  if (filters.capacity) {
    result = result.filter((v) => v.capacity_max >= filters.capacity!);
  }

  if (filters.priceLevel) {
    result = result.filter((v) => v.price_level === filters.priceLevel);
  }

  if (filters.eventType) {
    result = result.filter((v) => v.event_types.includes(filters.eventType as any));
  }

  return sortVenues(result, filters.sort);
}

export function getUniqueAreas(): string[] {
  return [...new Set(venues.map((v) => v.area))].sort();
}
