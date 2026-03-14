import { Area, BestFor, EventType, PriceLevel, SortOption } from "@/types/venue";

export const AREAS: Area[] = [
  "Shoreditch",
  "Bethnal Green",
  "Hackney",
  "Dalston",
  "Hoxton",
  "Whitechapel",
  "Mile End",
  "Bow",
  "Stratford",
  "Limehouse",
];

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "birthday", label: "Birthday" },
  { value: "comedy", label: "Comedy Night" },
  { value: "workshop", label: "Workshop" },
  { value: "networking", label: "Networking" },
  { value: "meetup", label: "Meetup" },
  { value: "community", label: "Community Event" },
  { value: "music", label: "Live Music" },
  { value: "private-dining", label: "Private Dining" },
  { value: "corporate", label: "Corporate" },
  { value: "exhibition", label: "Exhibition" },
  { value: "pop-up", label: "Pop-up" },
];

export const PRICE_LEVELS: { value: PriceLevel; label: string }[] = [
  { value: "free", label: "Free" },
  { value: "budget", label: "Budget (£)" },
  { value: "mid", label: "Mid-range (££)" },
  { value: "premium", label: "Premium (£££)" },
];

export const CAPACITY_OPTIONS = [
  { value: 20, label: "Up to 20" },
  { value: 50, label: "Up to 50" },
  { value: 100, label: "Up to 100" },
  { value: 200, label: "Up to 200" },
  { value: 500, label: "Up to 500" },
];

export const BEST_FOR_LABELS: Record<BestFor, string> = {
  comedy: "Great for comedy",
  birthdays: "Great for birthdays",
  networking: "Great for networking",
  workshops: "Great for workshops",
  meetups: "Great for meetups",
  "community-events": "Great for community events",
  "live-music": "Great for live music",
  "private-dining": "Great for private dining",
  parties: "Great for parties",
  corporate: "Great for corporate events",
  exhibitions: "Great for exhibitions",
  "pop-ups": "Great for pop-ups",
};

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "best-fit", label: "Best fit" },
  { value: "lowest-price", label: "Lowest price" },
  { value: "highest-capacity", label: "Highest capacity" },
  { value: "name-az", label: "Name A–Z" },
];
