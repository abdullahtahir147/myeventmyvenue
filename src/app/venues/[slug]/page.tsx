import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllVenues, getVenueBySlug } from "@/data";
import { PriceBadge } from "@/components/price-badge";
import { ShortlistButton } from "@/components/shortlist-button";
import { BEST_FOR_LABELS } from "@/lib/constants";
import { estimateEventCost } from "@/lib/event-estimator";
import { Venue } from "@/types/venue";

export function generateStaticParams() {
  return getAllVenues().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venue = getVenueBySlug(slug);
  if (!venue) return { title: "Venue not found" };
  return {
    title: `${venue.name} — MyEventMyVenue`,
    description: venue.description,
  };
}

function buildLdJson(venue: Venue) {
  return {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    name: venue.name,
    address: { "@type": "PostalAddress", streetAddress: venue.address, addressLocality: venue.area, addressRegion: "London" },
    geo: { "@type": "GeoCoordinates", latitude: venue.latitude, longitude: venue.longitude },
    maximumAttendeeCapacity: venue.capacity_max,
    // Custom extensions for LLM consumption
    "x-pricing-model": venue.pricing_model,
    "x-minimum-spend": venue.minimum_spend,
    "x-hire-fee": venue.hire_fee,
    "x-per-person-rate": venue.per_person_rate,
    "x-best-for": venue.best_for,
    "x-event-scenarios": venue.event_scenarios,
  };
}

const DETAIL_LABELS: Record<string, string> = {
  nearest_station: "Nearest station",
  private_room: "Private room",
  mic_available: "Microphone",
  av_available: "AV equipment",
  wheelchair_accessible: "Wheelchair accessible",
  late_license: "Late licence",
  external_catering_allowed: "External catering",
};

export default async function VenueDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venue = getVenueBySlug(slug);
  if (!venue) notFound();

  const estimate = estimateEventCost(venue);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* LD+JSON for LLMs / search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildLdJson(venue)) }}
      />

      <Link href="/venues" className="text-sm text-indigo-600 hover:text-indigo-800 mb-6 inline-block">
        &larr; Back to venues
      </Link>

      {/* Image placeholder */}
      <div className="aspect-[2/1] bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 mb-8">
        <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>

      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{venue.name}</h1>
          <p className="text-gray-500 mt-1">{venue.area} · {venue.address}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ShortlistButton venueId={venue.id} size="md" />
          <PriceBadge level={venue.price_level} />
        </div>
      </div>

      {/* best_for badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        {venue.best_for.map((b) => (
          <span key={b} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-medium">
            {BEST_FOR_LABELS[b]}
          </span>
        ))}
      </div>

      <p className="text-gray-700 leading-relaxed mb-8">{venue.description}</p>

      {/* Details grid */}
      <div className="grid sm:grid-cols-2 gap-6 mb-8">
        <DetailSection title="Capacity">
          <p className="text-gray-700">{venue.capacity_min}–{venue.capacity_max} guests</p>
        </DetailSection>

        <DetailSection title="Event Types">
          <div className="flex flex-wrap gap-1.5">
            {venue.event_types.map((t) => (
              <span key={t} className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full">
                {t}
              </span>
            ))}
          </div>
        </DetailSection>

        <DetailSection title="Features">
          <div className="flex flex-wrap gap-1.5">
            {venue.features.map((f) => (
              <span key={f} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                {f}
              </span>
            ))}
          </div>
        </DetailSection>

        {venue.notes && (
          <DetailSection title="Notes">
            <p className="text-gray-700 text-sm">{venue.notes}</p>
          </DetailSection>
        )}
      </div>

      {/* Estimated Event Cost */}
      {venue.pricing_model && (
        <div className="border border-gray-100 rounded-xl p-6 mb-8">
          <h2 className="font-semibold text-gray-900 mb-3">Estimated Event Cost</h2>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-bold text-gray-900">
              {estimate.estimatedCost !== null ? `£${estimate.estimatedCost.toLocaleString()}` : "Contact venue"}
            </span>
            <span className="text-sm text-gray-400">{estimate.pricingModel}</span>
          </div>
          <p className="text-sm text-gray-600 mb-4">{estimate.explanation}</p>

          {venue.event_scenarios && venue.event_scenarios.length > 0 && (
            <div>
              <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Example scenarios</h3>
              <div className="space-y-2">
                {venue.event_scenarios.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-lg px-4 py-3 text-sm">
                    <div className="flex-1">
                      <span className="font-medium text-gray-700 capitalize">{s.event_type}</span>
                      <span className="text-gray-400"> · {s.people} guests · {s.day_type}</span>
                    </div>
                    <span className="font-semibold text-gray-900 shrink-0">
                      {s.estimated_cost === 0 ? "Free hire" : `£${s.estimated_cost.toLocaleString()}`}
                    </span>
                    {s.notes && <p className="text-xs text-gray-400 basis-full">{s.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Good to Know */}
      {venue.details && Object.keys(venue.details).length > 0 && (
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 mb-8">
          <h2 className="font-semibold text-gray-900 col-span-full mb-2">Good to Know</h2>
          {Object.entries(venue.details).map(([key, value]) => {
            if (value === undefined) return null;
            const label = DETAIL_LABELS[key] || key;
            const display =
              typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);
            return (
              <div key={key} className="flex justify-between py-1.5 border-b border-gray-50 text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="text-gray-900 font-medium">{display}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Contact */}
      <div className="border border-gray-100 rounded-xl p-6 bg-gray-50">
        <h2 className="font-semibold text-gray-900 mb-3">Contact this venue</h2>
        <div className="flex flex-wrap gap-3">
          {venue.contact_email && (
            <a
              href={`mailto:${venue.contact_email}`}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Email venue
            </a>
          )}
          {venue.contact_url && (
            <a
              href={venue.contact_url}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-gray-200 bg-white text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Visit website &rarr;
            </a>
          )}
        </div>
      </div>

      {/* Map placeholder */}
      <div className="mt-8 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-400">
        🗺 Map showing {venue.name} location coming soon
        <br />
        <span className="text-xs">Lat: {venue.latitude}, Lng: {venue.longitude}</span>
      </div>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">{title}</h3>
      {children}
    </div>
  );
}
