export type PriceLevel = "free" | "budget" | "mid" | "premium";

export type EventType =
  | "birthday"
  | "comedy"
  | "workshop"
  | "networking"
  | "meetup"
  | "community"
  | "music"
  | "private-dining"
  | "corporate"
  | "exhibition"
  | "pop-up";

export type BestFor =
  | "comedy"
  | "birthdays"
  | "networking"
  | "workshops"
  | "meetups"
  | "community-events"
  | "live-music"
  | "private-dining"
  | "parties"
  | "corporate"
  | "exhibitions"
  | "pop-ups";

export type SortOption = "best-fit" | "lowest-price" | "highest-capacity" | "name-az";

export type Area =
  | "Shoreditch"
  | "Bethnal Green"
  | "Hackney"
  | "Dalston"
  | "Hoxton"
  | "Whitechapel"
  | "Mile End"
  | "Bow"
  | "Stratford"
  | "Limehouse";

export type PricingModel = "minimum_spend" | "hire_fee" | "revenue_share" | "per_person" | "free";

export interface EventScenario {
  event_type: string;
  people: number;
  day_type: "weekday" | "weekend";
  estimated_cost: number;
  notes?: string;
}

export interface VenueDetails {
  nearest_station?: string;
  private_room?: boolean;
  mic_available?: boolean;
  av_available?: boolean;
  wheelchair_accessible?: boolean;
  late_license?: boolean;
  external_catering_allowed?: boolean;
}

export interface Venue {
  id: string;
  name: string;
  slug: string;
  description: string;
  area: Area;
  address: string;
  latitude: number;
  longitude: number;
  capacity_min: number;
  capacity_max: number;
  price_level: PriceLevel;
  event_types: EventType[];
  best_for: BestFor[];
  features: string[];
  contact_email: string;
  contact_url: string;
  image_url: string;
  source_type: "seed" | "manual" | "scraped";
  notes: string;
  created_at: string;
  updated_at: string;
  // V1 pricing
  pricing_model?: PricingModel;
  minimum_spend?: number;
  hire_fee?: number;
  per_person_rate?: number;
  revenue_share_percent?: number;
  event_scenarios?: EventScenario[];
  // V1 venue details
  details?: VenueDetails;
}

export interface VenueFilters {
  search?: string;
  area?: Area | "";
  capacity?: number;
  priceLevel?: PriceLevel | "";
  eventType?: EventType | "";
  sort?: SortOption;
}
