import { NextRequest, NextResponse } from "next/server";
import { rankVenuesForEvent, EventPlan } from "@/lib/venue-scorer";
import { EventType, Area } from "@/types/venue";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const eventType = params.get("event_type") as EventType | null;
  const guestCount = Number(params.get("guest_count"));
  const area = (params.get("area") ?? "") as Area | "";
  const dayType = (params.get("day_type") ?? "weekday") as "weekday" | "weekend";

  if (!eventType || !guestCount || guestCount < 1) {
    return NextResponse.json(
      { error: "Required: event_type, guest_count (>0). Optional: area, day_type." },
      { status: 400 }
    );
  }

  const plan: EventPlan = { eventType, guestCount, area, dayType };
  const results = rankVenuesForEvent(plan);

  return NextResponse.json({
    plan,
    count: results.length,
    results: results.map((sv) => ({
      venue_id: sv.venue.id,
      name: sv.venue.name,
      slug: sv.venue.slug,
      area: sv.venue.area,
      capacity: `${sv.venue.capacity_min}-${sv.venue.capacity_max}`,
      score: sv.score,
      breakdown: sv.breakdown,
      estimated_cost: sv.estimate.estimatedCost,
      pricing_model: sv.estimate.pricingModel,
      explanation: sv.estimate.explanation,
    })),
  });
}
