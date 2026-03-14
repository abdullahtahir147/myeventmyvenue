import { Venue, Area, PriceLevel, PricingModel, EventType, BestFor } from "@/types/venue";

/* ─── Types ────────────────────────────────────────────────── */

/** Minimum fields required to create a venue */
type VenueRequired = Pick<
  Venue,
  "name" | "area" | "address" | "capacity_min" | "capacity_max" | "price_level" | "event_types"
>;

/** All other fields are optional overrides */
type VenueOptional = Partial<Omit<Venue, keyof VenueRequired>>;

export type VenueInput = VenueRequired & VenueOptional;

/* ─── Builder ──────────────────────────────────────────────── */

/**
 * Minimal venue builder — fills defaults so you only specify what matters.
 * Returns a fully valid Venue object ready to paste into venues.ts.
 */
export function buildVenue(input: VenueInput): Venue {
  const now = new Date().toISOString().slice(0, 10);
  const slug =
    input.slug ??
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  return {
    id: input.id ?? String(Date.now()),
    name: input.name,
    slug,
    description: input.description ?? "",
    area: input.area,
    address: input.address,
    latitude: input.latitude ?? 51.52,
    longitude: input.longitude ?? -0.07,
    capacity_min: input.capacity_min,
    capacity_max: input.capacity_max,
    price_level: input.price_level,
    event_types: input.event_types,
    best_for: input.best_for ?? [],
    features: input.features ?? [],
    contact_email: input.contact_email ?? "",
    contact_url: input.contact_url ?? "",
    image_url: input.image_url ?? "",
    source_type: input.source_type ?? "manual",
    notes: input.notes ?? "",
    created_at: input.created_at ?? now,
    updated_at: input.updated_at ?? now,
    pricing_model: input.pricing_model,
    minimum_spend: input.minimum_spend,
    hire_fee: input.hire_fee,
    per_person_rate: input.per_person_rate,
    revenue_share_percent: input.revenue_share_percent,
    event_scenarios: input.event_scenarios,
    details: input.details,
  };
}

/* ─── Batch builder ────────────────────────────────────────── */

/**
 * Build multiple venues at once. Useful for bulk data imports.
 * Each venue gets a unique ID based on timestamp + index.
 */
export function buildVenues(inputs: VenueInput[]): Venue[] {
  const base = Date.now();
  return inputs.map((input, i) =>
    buildVenue({ ...input, id: input.id ?? String(base + i) })
  );
}

/* ─── Venue templates ──────────────────────────────────────── */

/**
 * Pre-configured venue templates for common East London venue types.
 * Use `applyTemplate(template, overrides)` to create a venue from a template.
 *
 * Templates reduce boilerplate: just specify name, address, and any overrides.
 */
export const VENUE_TEMPLATES = {
  /** Small pub with comedy/music. Budget, min spend model. */
  pub: {
    area: "Shoreditch" as Area,
    capacity_min: 20,
    capacity_max: 80,
    price_level: "budget" as PriceLevel,
    pricing_model: "minimum_spend" as PricingModel,
    event_types: ["comedy", "birthday", "music", "networking"] as EventType[],
    best_for: ["comedy", "birthdays", "parties"] as BestFor[],
    details: { late_license: true, mic_available: true },
  },

  /** Mid-range bar with flexible space. */
  bar: {
    area: "Dalston" as Area,
    capacity_min: 30,
    capacity_max: 120,
    price_level: "mid" as PriceLevel,
    pricing_model: "minimum_spend" as PricingModel,
    event_types: ["birthday", "networking", "music", "corporate"] as EventType[],
    best_for: ["parties", "networking"] as BestFor[],
    details: { late_license: true, private_room: true },
  },

  /** Community space: workshops, meetups, talks. Budget/free. */
  community_space: {
    area: "Hackney" as Area,
    capacity_min: 10,
    capacity_max: 50,
    price_level: "budget" as PriceLevel,
    pricing_model: "hire_fee" as PricingModel,
    event_types: ["workshop", "meetup", "community", "networking"] as EventType[],
    best_for: ["workshops", "meetups", "community-events"] as BestFor[],
    details: { wheelchair_accessible: true, av_available: true },
  },

  /** Restaurant with private dining area. Mid-premium. */
  restaurant: {
    area: "Shoreditch" as Area,
    capacity_min: 10,
    capacity_max: 40,
    price_level: "mid" as PriceLevel,
    pricing_model: "per_person" as PricingModel,
    event_types: ["private-dining", "birthday", "corporate"] as EventType[],
    best_for: ["private-dining", "birthdays"] as BestFor[],
    details: { private_room: true, external_catering_allowed: false },
  },

  /** Gallery or creative space. Mid-range, hire fee model. */
  gallery: {
    area: "Bethnal Green" as Area,
    capacity_min: 20,
    capacity_max: 100,
    price_level: "mid" as PriceLevel,
    pricing_model: "hire_fee" as PricingModel,
    event_types: ["exhibition", "pop-up", "corporate", "networking"] as EventType[],
    best_for: ["exhibitions", "pop-ups", "corporate"] as BestFor[],
    details: { av_available: true, wheelchair_accessible: true },
  },

  /** Warehouse/event space. Large, premium. */
  warehouse: {
    area: "Hackney" as Area,
    capacity_min: 50,
    capacity_max: 300,
    price_level: "premium" as PriceLevel,
    pricing_model: "hire_fee" as PricingModel,
    event_types: ["music", "corporate", "exhibition", "pop-up"] as EventType[],
    best_for: ["live-music", "corporate", "exhibitions", "pop-ups"] as BestFor[],
    details: { av_available: true, external_catering_allowed: true },
  },
} as const;

export type VenueTemplate = keyof typeof VENUE_TEMPLATES;

/**
 * Create a venue from a template with overrides.
 * Only name and address are required — everything else comes from the template.
 *
 * Example:
 *   applyTemplate("pub", { name: "The Crown", address: "12 Rivington St" })
 */
export function applyTemplate(
  template: VenueTemplate,
  overrides: Pick<Venue, "name" | "address"> & Partial<Omit<Venue, "name" | "address">>
): Venue {
  const base = VENUE_TEMPLATES[template];
  return buildVenue({ ...base, ...overrides });
}

/* ─── Validation ───────────────────────────────────────────── */

export interface ValidationError {
  field: string;
  message: string;
}

/** Basic validation for venue data before saving */
export function validateVenue(input: VenueInput): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!input.name.trim()) errors.push({ field: "name", message: "Name is required" });
  if (!input.address.trim()) errors.push({ field: "address", message: "Address is required" });
  if (input.capacity_min < 1) errors.push({ field: "capacity_min", message: "Minimum capacity must be at least 1" });
  if (input.capacity_max < input.capacity_min) errors.push({ field: "capacity_max", message: "Maximum capacity must be >= minimum" });
  if (input.event_types.length === 0) errors.push({ field: "event_types", message: "At least one event type is required" });

  if (input.pricing_model === "minimum_spend" && !input.minimum_spend) {
    errors.push({ field: "minimum_spend", message: "Minimum spend is required for this pricing model" });
  }
  if (input.pricing_model === "hire_fee" && !input.hire_fee) {
    errors.push({ field: "hire_fee", message: "Hire fee is required for this pricing model" });
  }
  if (input.pricing_model === "per_person" && !input.per_person_rate) {
    errors.push({ field: "per_person_rate", message: "Per-person rate is required for this pricing model" });
  }

  return errors;
}

/* ─── Re-export option arrays for form use ─────────────────── */

export const AREA_OPTIONS: Area[] = [
  "Shoreditch", "Bethnal Green", "Hackney", "Dalston", "Hoxton",
  "Whitechapel", "Mile End", "Bow", "Stratford", "Limehouse",
];

export const PRICE_LEVEL_OPTIONS: PriceLevel[] = ["free", "budget", "mid", "premium"];

export const PRICING_MODEL_OPTIONS: PricingModel[] = [
  "minimum_spend", "hire_fee", "per_person", "revenue_share", "free",
];

export const EVENT_TYPE_OPTIONS: EventType[] = [
  "birthday", "comedy", "workshop", "networking", "meetup",
  "community", "music", "private-dining", "corporate", "exhibition", "pop-up",
];

export const BEST_FOR_OPTIONS: BestFor[] = [
  "comedy", "birthdays", "networking", "workshops", "meetups",
  "community-events", "live-music", "private-dining", "parties",
  "corporate", "exhibitions", "pop-ups",
];
