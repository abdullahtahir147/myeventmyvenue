import { ScoredVenue, EventPlan } from "@/lib/venue-scorer";
import { EVENT_TYPES } from "@/lib/constants";

/**
 * Generates a deterministic, human-readable recommendation explanation
 * based on the venue's score breakdown and event plan.
 *
 * V3.5: Improved sentence flow and clarity.
 */
export function generateExplanation(sv: ScoredVenue, plan: EventPlan): string {
  const { venue, breakdown, estimate } = sv;
  const parts: string[] = [];

  const eventLabel =
    EVENT_TYPES.find((e) => e.value === plan.eventType)?.label?.toLowerCase() ??
    plan.eventType;

  // 1. Best-for / event type match — lead with the strongest signal
  if (breakdown.bestFor > 0 && breakdown.eventType > 0) {
    parts.push(`A strong fit for ${eventLabel}s`);
  } else if (breakdown.bestFor > 0) {
    parts.push(`Well suited for ${eventLabel}s`);
  } else if (breakdown.eventType > 0) {
    parts.push(`Hosts ${eventLabel}s`);
  }

  // 2. Capacity fit — describe how well guests fit
  if (breakdown.capacity >= 30) {
    parts.push(
      `fits ${plan.guestCount} guests comfortably (capacity ${venue.capacity_min}\u2013${venue.capacity_max})`
    );
  } else if (breakdown.capacity >= 18) {
    parts.push(`can accommodate ${plan.guestCount} guests`);
  } else if (breakdown.capacity >= 10) {
    parts.push(`could stretch to fit ${plan.guestCount} guests`);
  }

  // 3. Pricing context — combine cost + model into one phrase
  const modelLabels: Record<string, string> = {
    minimum_spend: "bar minimum",
    hire_fee: "flat hire fee",
    per_person: "per-person pricing",
    revenue_share: "revenue share",
    free: "free community access",
  };
  const modelPhrase = venue.pricing_model ? modelLabels[venue.pricing_model] : null;

  if (estimate.estimatedCost === 0) {
    parts.push("with no upfront hire fee");
  } else if (estimate.estimatedCost !== null && breakdown.price >= 7) {
    if (modelPhrase) {
      parts.push(`keeps costs low with a ${modelPhrase} model`);
    } else {
      parts.push("keeps costs low");
    }
  } else if (estimate.estimatedCost !== null && breakdown.price <= 3) {
    parts.push("though pricing is on the higher side");
  } else if (modelPhrase) {
    parts.push(`uses a ${modelPhrase} model`);
  }

  // 4. Scenario match — only if strong match
  if (breakdown.scenario >= 3 && venue.event_scenarios) {
    const match = venue.event_scenarios.find(
      (s) => s.event_type === plan.eventType
    );
    if (match) {
      parts.push(
        `has hosted similar ${eventLabel}s for ${match.people} guests`
      );
    }
  }

  // 5. Area match
  if (plan.area && breakdown.area >= 10) {
    parts.push(`located right in ${plan.area}`);
  }

  // Assemble sentence
  if (parts.length === 0) {
    return "This venue could work for your event \u2014 contact them for details.";
  }

  // Capitalise first part, join with commas, end with period
  let sentence = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  for (let i = 1; i < parts.length; i++) {
    const isLast = i === parts.length - 1;
    const part = parts[i];
    if (isLast && parts.length > 2) {
      sentence += `, and ${part}`;
    } else {
      sentence += `, ${part}`;
    }
  }
  return sentence + ".";
}
