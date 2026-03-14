import { Venue, EventType, Area, BestFor } from "@/types/venue";
import { getAllVenues } from "@/data";
import { estimateEventCost, CostEstimate } from "@/lib/event-estimator";

/* ─── Types ─────────────────────────────────────────────────── */

export interface EventPlan {
  eventType: EventType;
  guestCount: number;
  area: Area | "";
  dayType: "weekday" | "weekend";
}

export interface ScoreBreakdown {
  capacity: number;   // 0–30
  eventType: number;  // 0–25
  bestFor: number;    // 0–25
  area: number;       // 0–10
  price: number;      // 0–10
  scenario: number;   // 0–5  (V2)
  penalty: number;    // 0 or -5  (V2)
}

export interface ScoredVenue {
  venue: Venue;
  score: number;           // 0–100 (capped)
  breakdown: ScoreBreakdown;
  estimate: CostEstimate;
}

/* ─── EventType → BestFor mapping ───────────────────────────── */

export const EVENT_TO_BESTFOR: Record<EventType, BestFor[]> = {
  birthday: ["birthdays", "parties"],
  comedy: ["comedy"],
  workshop: ["workshops"],
  networking: ["networking"],
  meetup: ["meetups"],
  community: ["community-events"],
  music: ["live-music"],
  "private-dining": ["private-dining"],
  corporate: ["corporate"],
  exhibition: ["exhibitions"],
  "pop-up": ["pop-ups"],
};

/* ─── Individual scorers ────────────────────────────────────── */

function scoreCapacity(venue: Venue, guestCount: number): number {
  const { capacity_min, capacity_max } = venue;

  // Perfect fit: guest count within the venue's stated range
  if (guestCount >= capacity_min && guestCount <= capacity_max) return 30;

  // How far outside the range is the guest count?
  const distBelow = capacity_min - guestCount; // positive if guests < min
  const distAbove = guestCount - capacity_max; // positive if guests > max
  const distance = Math.max(distBelow, distAbove, 0);
  const nearestBound = distBelow > 0 ? capacity_min : capacity_max;
  const pct = nearestBound > 0 ? distance / nearestBound : 1;

  if (pct <= 0.1) return 25;  // within 10% of boundary
  if (pct <= 0.25) return 18; // within 25%
  if (pct <= 0.5) return 10;  // within 50%
  return 0;                   // too far — filtered out
}

function scoreEventType(venue: Venue, eventType: EventType): number {
  return venue.event_types.includes(eventType) ? 25 : 0;
}

function scoreBestFor(venue: Venue, eventType: EventType): number {
  const relevantTags = EVENT_TO_BESTFOR[eventType] || [];
  const hasMatch = relevantTags.some((tag) => venue.best_for.includes(tag));
  return hasMatch ? 25 : 0;
}

function scoreArea(venue: Venue, area: Area | ""): number {
  if (!area) return 10; // No area preference — neutral score
  return venue.area === area ? 10 : 0;
}

function scorePrice(venue: Venue): number {
  const map: Record<string, number> = {
    free: 10,
    budget: 7,
    mid: 5,
    premium: 3,
  };
  return map[venue.price_level] ?? 5;
}

function scoreScenario(venue: Venue, plan: EventPlan): number {
  if (!venue.event_scenarios || venue.event_scenarios.length === 0) return 0;

  let bonus = 0;
  for (const s of venue.event_scenarios) {
    if (s.event_type === plan.eventType) bonus = Math.max(bonus, 3);
    if (s.event_type === plan.eventType && s.day_type === plan.dayType) bonus = 5;
  }
  return bonus;
}

function calcPenalty(eventTypeScore: number, bestForScore: number): number {
  // If the venue doesn't match the event type at all and has no relevant best_for tags
  return eventTypeScore === 0 && bestForScore === 0 ? -5 : 0;
}

/* ─── Main scoring function ─────────────────────────────────── */

function scoreVenue(venue: Venue, plan: EventPlan): ScoredVenue {
  const eventTypeScore = scoreEventType(venue, plan.eventType);
  const bestForScore = scoreBestFor(venue, plan.eventType);

  const breakdown: ScoreBreakdown = {
    capacity: scoreCapacity(venue, plan.guestCount),
    eventType: eventTypeScore,
    bestFor: bestForScore,
    area: scoreArea(venue, plan.area),
    price: scorePrice(venue),
    scenario: scoreScenario(venue, plan),
    penalty: calcPenalty(eventTypeScore, bestForScore),
  };

  const rawScore =
    breakdown.capacity +
    breakdown.eventType +
    breakdown.bestFor +
    breakdown.area +
    breakdown.price +
    breakdown.scenario +
    breakdown.penalty;

  // Cap at 100 for display
  const score = Math.max(0, Math.min(100, rawScore));

  const estimate = estimateEventCost(venue, plan.eventType, plan.guestCount);

  return { venue, score, breakdown, estimate };
}

/* ─── Public API ────────────────────────────────────────────── */

export function rankVenuesForEvent(plan: EventPlan): ScoredVenue[] {
  const venues = getAllVenues();

  return venues
    .map((v) => scoreVenue(v, plan))
    .filter((sv) => sv.breakdown.capacity > 0) // Exclude venues that can't fit guests at all
    .sort((a, b) => b.score - a.score);
}
