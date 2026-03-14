import { Venue } from "@/types/venue";

export interface CostEstimate {
  estimatedCost: number | null;
  pricingModel: string;
  explanation: string;
}

export function estimateEventCost(
  venue: Venue,
  _eventType?: string,
  guestCount?: number
): CostEstimate {
  const model = venue.pricing_model;

  if (!model || model === "free") {
    return {
      estimatedCost: 0,
      pricingModel: "Free",
      explanation: "No hire fee — free for community use or included with purchase.",
    };
  }

  if (model === "minimum_spend") {
    return {
      estimatedCost: venue.minimum_spend ?? null,
      pricingModel: "Minimum spend",
      explanation: venue.minimum_spend
        ? `Venue requires a minimum bar/food spend of £${venue.minimum_spend}. No separate hire fee if minimum is met.`
        : "Venue operates on a minimum spend basis. Contact for details.",
    };
  }

  if (model === "hire_fee") {
    return {
      estimatedCost: venue.hire_fee ?? null,
      pricingModel: "Hire fee",
      explanation: venue.hire_fee
        ? `Flat venue hire fee of £${venue.hire_fee}. Food, drink, and extras are additional.`
        : "Venue charges a hire fee. Contact for current rates.",
    };
  }

  if (model === "per_person") {
    const rate = venue.per_person_rate;
    if (rate && guestCount) {
      return {
        estimatedCost: rate * guestCount,
        pricingModel: "Per person",
        explanation: `£${rate} per person × ${guestCount} guests = £${rate * guestCount} estimated total.`,
      };
    }
    return {
      estimatedCost: rate ? rate * (venue.capacity_min || 20) : null,
      pricingModel: "Per person",
      explanation: rate
        ? `£${rate} per person. Total depends on guest count.`
        : "Venue charges per person. Contact for rates.",
    };
  }

  if (model === "revenue_share") {
    return {
      estimatedCost: 0,
      pricingModel: "Revenue share",
      explanation: venue.revenue_share_percent
        ? `No upfront hire fee. Venue takes ${venue.revenue_share_percent}% of ticket/bar revenue.`
        : "No upfront hire fee. Venue operates on a revenue share basis.",
    };
  }

  return {
    estimatedCost: null,
    pricingModel: "Contact venue",
    explanation: "Contact the venue directly for pricing information.",
  };
}
