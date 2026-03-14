# MyEventMyVenue

A venue discovery platform for small events in East London. Find spaces for birthdays, comedy nights, workshops, networking events, and more.

## Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Local seed data** (no database required for V0)

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## File Structure

```
src/
├── app/                        # Next.js app router pages
│   ├── page.tsx                # Homepage
│   ├── layout.tsx              # Root layout (Shortlist + Compare providers)
│   ├── globals.css             # Tailwind imports
│   ├── plan/page.tsx           # Plan My Event (scoring + results)
│   ├── compare/page.tsx        # Side-by-side venue comparison
│   ├── shortlist/page.tsx      # Saved venues
│   ├── submit/page.tsx         # Submit a venue form
│   ├── internal/add-venue/     # Internal venue JSON generator
│   ├── api/venues/route.ts     # GET /api/venues
│   ├── api/plan/route.ts       # GET /api/plan
│   └── venues/
│       ├── page.tsx            # Venue listing (filterable)
│       ├── venue-grid.tsx      # Client-side filtered grid
│       └── [slug]/page.tsx     # Venue detail page
├── components/                 # Reusable UI components
│   ├── header.tsx              # Nav with Compare + Shortlist badges
│   ├── footer.tsx
│   ├── venue-card.tsx
│   ├── venue-filters.tsx
│   ├── price-badge.tsx
│   ├── shortlist-provider.tsx  # Shortlist context (localStorage)
│   ├── shortlist-button.tsx
│   ├── compare-provider.tsx    # Compare context (localStorage, max 4)
│   └── compare-button.tsx
├── data/                       # Data access layer
│   ├── index.ts                # Query functions (swap for DB later)
│   └── venues.ts               # Seed data (27 East London venues)
├── lib/
│   ├── constants.ts            # Filter options, areas, event types
│   ├── event-estimator.ts      # Event cost estimation utility
│   ├── venue-scorer.ts         # Venue scoring + ranking engine
│   ├── explainer.ts            # Rule-based recommendation explanations
│   ├── feedback.ts             # Feedback abstraction layer
│   └── venue-builder.ts        # Typed venue builder with defaults
└── types/
    └── venue.ts                # TypeScript types
```

## Architecture

The data layer (`src/data/index.ts`) provides functions like `getAllVenues()`, `getVenueBySlug()`, and `filterVenues()`. The UI only imports from this layer, so swapping seed data for a database requires changing only `src/data/`.

## Replacing Seed Data with a Real Database

1. Set up your database (Supabase, Postgres, SQLite, etc.)
2. Create a `venues` table matching the `Venue` type in `src/types/venue.ts`
3. Update `src/data/index.ts` to query the database instead of importing from `venues.ts`
4. No UI changes needed

## V0.5 Features

- **`best_for` field**: Each venue has curated "Great for…" badges shown on cards and detail pages
- **Sorting**: Sort venues by best fit, lowest price, highest capacity, or name A–Z
- **Shortlist / favourites**: Save venues to a shortlist (localStorage), view on `/shortlist`, count shown in header
- **Homepage collections**: "Popular collections" section with pre-filtered browse links
- **Improved venue cards**: Cleaner layout with best_for badges, capacity, and standout notes
- **Fixed homepage links**: Explicit event-type mapping instead of brittle string replacement

## V1 Features

- **Structured venue pricing**: Each venue has a `pricing_model` (minimum_spend, hire_fee, per_person, revenue_share, free) with corresponding cost fields
- **Event scenario examples**: Real-world pricing scenarios (e.g. "40-person comedy night, weekday, £0 hire with £350 bar minimum")
- **Event cost estimation**: `estimateEventCost(venue, eventType, guestCount)` utility returns estimated cost with explanation
- **Richer venue details**: "Good to Know" section with nearest station, private room, mic, AV, accessibility, late licence, external catering
- **LLM-friendly structured data**: `application/ld+json` on each venue page with pricing, capacity, and scenario data
- **27 venues**: 12 additional East London venues with full pricing and detail data

## V1.5 Features

- **Plan My Event**: Interactive event planner at `/plan` — input event type, guest count, area, and day type to get a ranked list of venues
- **Venue scoring**: 100-point scoring system across capacity match, event type, best-for alignment, area, and price suitability
- **Cost estimates in results**: Each ranked venue shows estimated cost using `estimateEventCost()`
- **Header + homepage integration**: "Plan My Event" in nav and hero CTA

## V2 Features

- **Venue comparison**: Select up to 4 venues from plan results or shortlist, compare side-by-side at `/compare` (cost, capacity, pricing model, facilities, accessibility)
- **Recommendation explanations**: Each plan result includes a human-readable, rule-based explanation (e.g. "Great fit for comedy nights, fits 40 guests comfortably, keeps costs low with a bar minimum model.")
- **Feedback hooks**: Lightweight feedback buttons (Useful / Too expensive / Wrong fit) on plan results, stored in localStorage with a swappable abstraction layer
- **Improved scoring**: Smoother capacity closeness curve, event scenario bonus (+5 for matching scenarios), penalty for weak event-type alignment
- **Compare nav link**: Header shows Compare with count badge, floating compare bar on plan and shortlist pages

## V3 Features

- **API routes**: Structured JSON endpoints for external/LLM consumption
  - `GET /api/venues` — returns all venues as JSON
  - `GET /api/plan?event_type=comedy&guest_count=40&area=Shoreditch&day_type=weekday` — returns ranked venue recommendations with scores and cost estimates
- **Venue builder**: `buildVenue()` utility with type-safe defaults for consistent venue authoring
- **Internal add-venue page**: `/internal/add-venue` — form that generates valid venue JSON for pasting into the dataset

## Vision

MyEventMyVenue aims to become a structured venue intelligence dataset for small events. The data model is designed to be consumed by LLMs and used to estimate event costs, compare venues, and eventually power AI-assisted venue matching.

## Roadmap

- **V3** (current): API routes, venue builder, internal add-venue tool
- **V4**: Real database (Supabase or Postgres) + ingestion scripts
- **V5**: Venue submissions with admin moderation
- **V6**: AI-powered venue matching
- **Future**: Map integration (Mapbox/Leaflet), reviews, analytics dashboard
