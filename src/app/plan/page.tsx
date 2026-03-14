"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EVENT_TYPES, AREAS, BEST_FOR_LABELS } from "@/lib/constants";
import { rankVenuesForEvent, EventPlan, ScoredVenue } from "@/lib/venue-scorer";
import { generateExplanation } from "@/lib/explainer";
import { submitFeedback, FeedbackType } from "@/lib/feedback";
import { parseEventDescription, EXAMPLE_PROMPTS } from "@/lib/nl-parser";
import { PriceBadge } from "@/components/price-badge";
import { ShortlistButton } from "@/components/shortlist-button";
import { CompareButton } from "@/components/compare-button";
import { useCompare } from "@/components/compare-provider";
import { EventType, Area } from "@/types/venue";

/* ─── Score badge colour helper ─────────────────────────────── */

function scoreBadge(score: number) {
  if (score >= 80) return { label: "Excellent match", color: "bg-green-50 text-green-700 border-green-200" };
  if (score >= 60) return { label: "Great match", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  if (score >= 40) return { label: "Good match", color: "bg-amber-50 text-amber-700 border-amber-200" };
  return { label: "Partial match", color: "bg-gray-50 text-gray-600 border-gray-200" };
}

/* ─── Breakdown chip ────────────────────────────────────────── */

function Chip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
        ok ? "bg-green-50 text-green-700 border-green-100" : "bg-gray-50 text-gray-400 border-gray-100"
      }`}
    >
      {ok ? "\u2713" : "\u2013"} {label}
    </span>
  );
}

/* ─── Feedback buttons ──────────────────────────────────────── */

const FEEDBACK_OPTIONS: { type: FeedbackType; icon: string; label: string }[] = [
  { type: "useful", icon: "\uD83D\uDC4D", label: "Useful" },
  { type: "too-expensive", icon: "\uD83D\uDCB0", label: "Too expensive" },
  { type: "wrong-fit", icon: "\u2716", label: "Wrong fit" },
];

function FeedbackBar({ venueId, plan }: { venueId: string; plan: EventPlan }) {
  const [sent, setSent] = useState<FeedbackType | null>(null);

  if (sent) {
    return <p className="text-xs text-gray-400 mt-2">Thanks for your feedback.</p>;
  }

  return (
    <div className="flex items-center gap-1.5 mt-2">
      {FEEDBACK_OPTIONS.map((opt) => (
        <button
          key={opt.type}
          type="button"
          onClick={() => {
            submitFeedback({ venueId, eventPlan: plan, feedback: opt.type, timestamp: Date.now() });
            setSent(opt.type);
          }}
          className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 bg-white border border-gray-200/60 hover:border-gray-300 rounded-full px-2.5 py-1 transition-colors"
        >
          <span>{opt.icon}</span> {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ─── Result Card ───────────────────────────────────────────── */

function ResultCard({ sv, rank, plan }: { sv: ScoredVenue; rank: number; plan: EventPlan }) {
  const { venue, score, breakdown, estimate } = sv;
  const badge = scoreBadge(score);
  const explanation = generateExplanation(sv, plan);

  return (
    <div className="border border-gray-200/80 rounded-2xl p-5 sm:p-6 hover:shadow-md transition-shadow bg-white">
      <div className="flex items-start gap-4">
        {/* Rank */}
        <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
          {rank}
        </div>

        {/* Main info */}
        <div className="flex-1 min-w-0">
          {/* Name row */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <Link
                href={`/venues/${venue.slug}`}
                className="text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
              >
                {venue.name}
              </Link>
              <p className="text-sm text-gray-400 mt-0.5">
                {venue.area} &middot; {venue.capacity_min}&ndash;{venue.capacity_max} guests
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <CompareButton venueId={venue.id} />
              <ShortlistButton venueId={venue.id} size="sm" />
            </div>
          </div>

          {/* Score + price row */}
          <div className="flex items-center gap-2.5 mb-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.color}`}>
              {score}% &mdash; {badge.label}
            </span>
            <PriceBadge level={venue.price_level} />
          </div>

          {/* Explanation */}
          <p className="text-sm text-gray-600 leading-relaxed mb-3">{explanation}</p>

          {/* Estimated cost */}
          <div className="bg-gray-50/60 border border-gray-200/60 rounded-xl px-4 py-3 mb-3">
            <div className="flex items-baseline gap-2 mb-0.5">
              <span className="text-xl font-bold text-gray-900">
                {estimate.estimatedCost !== null ? `\u00A3${estimate.estimatedCost.toLocaleString()}` : "Contact venue"}
              </span>
              <span className="text-xs text-gray-400 font-medium">{estimate.pricingModel}</span>
            </div>
            <p className="text-sm text-gray-500">{estimate.explanation}</p>
          </div>

          {/* Score breakdown chips */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            <Chip ok={breakdown.capacity >= 18} label="Capacity" />
            <Chip ok={breakdown.eventType > 0} label="Event type" />
            <Chip ok={breakdown.bestFor > 0} label="Best for" />
            <Chip ok={breakdown.area >= 10} label="Area" />
            {breakdown.scenario > 0 && <Chip ok label="Scenario match" />}
          </div>

          {/* Best-for tags */}
          {venue.best_for.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {venue.best_for.map((b) => (
                <span key={b} className="text-xs font-medium bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                  {BEST_FOR_LABELS[b]}
                </span>
              ))}
            </div>
          )}

          {/* Feedback */}
          <FeedbackBar venueId={venue.id} plan={plan} />
        </div>
      </div>
    </div>
  );
}

/* ─── Floating compare bar ──────────────────────────────────── */

function CompareBar() {
  const { count } = useCompare();
  if (count === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
      <Link
        href="/compare"
        className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-full shadow-lg shadow-indigo-200/50 hover:bg-indigo-700 transition-all text-sm font-semibold"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M3 12h18M3 18h18" />
        </svg>
        Compare {count} venue{count !== 1 ? "s" : ""} &rarr;
      </Link>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────── */

function PlanPageInner() {
  const [eventType, setEventType] = useState<EventType | "">("");
  const [guestCount, setGuestCount] = useState<string>("");
  const [area, setArea] = useState<Area | "">("");
  const [dayType, setDayType] = useState<"weekday" | "weekend">("weekday");
  const [hasSearched, setHasSearched] = useState(false);
  const [nlInput, setNlInput] = useState("");
  const [nlApplied, setNlApplied] = useState(false);
  const searchParams = useSearchParams();

  /** Auto-fill from URL params (homepage deep-link) */
  useEffect(() => {
    const qEventType = searchParams.get("eventType") as EventType | null;
    const qGuests = searchParams.get("guests");
    const qArea = searchParams.get("area") as Area | null;
    const qDayType = searchParams.get("dayType") as "weekday" | "weekend" | null;
    const qText = searchParams.get("q");

    if (qEventType || qGuests) {
      if (qEventType) setEventType(qEventType);
      if (qGuests) setGuestCount(qGuests);
      if (qArea) setArea(qArea);
      if (qDayType) setDayType(qDayType);
      if (qText) setNlInput(qText);
      setNlApplied(true);
      // Auto-search if we have enough data
      if (qEventType && qGuests && Number(qGuests) > 0) {
        setHasSearched(true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Apply NL parse results to form fields */
  function applyNlInput(text: string) {
    const parsed = parseEventDescription(text);
    if (parsed.eventType) setEventType(parsed.eventType);
    if (parsed.guestCount) setGuestCount(String(parsed.guestCount));
    if (parsed.area) setArea(parsed.area);
    if (parsed.dayType) setDayType(parsed.dayType);
    setNlApplied(true);
  }

  function handleNlSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (nlInput.trim()) applyNlInput(nlInput);
  }

  function handleExampleClick(example: string) {
    setNlInput(example);
    applyNlInput(example);
  }

  const plan: EventPlan | null = useMemo(() => {
    if (!hasSearched || !eventType || !guestCount) return null;
    return {
      eventType: eventType as EventType,
      guestCount: Number(guestCount),
      area,
      dayType,
    };
  }, [hasSearched, eventType, guestCount, area, dayType]);

  const results: ScoredVenue[] = useMemo(() => {
    if (!plan) return [];
    return rankVenuesForEvent(plan);
  }, [plan]);

  const canSearch = eventType !== "" && guestCount !== "" && Number(guestCount) > 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (canSearch) setHasSearched(true);
  }

  function handleEdit() {
    setHasSearched(false);
  }

  function handleReset() {
    setEventType("");
    setGuestCount("");
    setArea("");
    setDayType("weekday");
    setNlInput("");
    setNlApplied(false);
    setHasSearched(false);
  }

  const eventLabel = EVENT_TYPES.find((e) => e.value === eventType)?.label ?? eventType;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <p className="text-sm font-medium text-indigo-600 mb-3 tracking-wide uppercase">Venue Recommendations</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 mb-3">Plan My Event</h1>
        <p className="text-gray-500 max-w-lg mx-auto leading-relaxed">
          Describe your event in plain English or use the form below. We&rsquo;ll rank the best venues with cost estimates.
        </p>
      </div>

      {/* ─── NL Input + Form ───────────────────────────────── */}
      {!hasSearched && (
        <>
          {/* Natural language input */}
          {!nlApplied && (
            <div className="mb-6">
              <form onSubmit={handleNlSubmit} className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-sm border border-gray-200/60">
                <input
                  type="text"
                  value={nlInput}
                  onChange={(e) => setNlInput(e.target.value)}
                  placeholder="e.g. Comedy night for 40 people in Shoreditch"
                  className="flex-1 bg-transparent px-4 py-2.5 text-sm focus:outline-none placeholder:text-gray-400"
                />
                <button
                  type="submit"
                  disabled={!nlInput.trim()}
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  Go
                </button>
              </form>

              {/* Example prompts */}
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="text-xs text-gray-400 py-1">Try:</span>
                {EXAMPLE_PROMPTS.slice(0, 4).map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => handleExampleClick(ex)}
                    className="text-xs text-gray-500 hover:text-indigo-600 bg-white shadow-sm border border-gray-200/60 hover:border-indigo-200 px-3 py-1 rounded-full transition-colors"
                  >
                    {ex}
                  </button>
                ))}
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-gray-50 px-3 text-xs text-gray-400">or fill in manually</span>
                </div>
              </div>
            </div>
          )}

          {/* Pre-fill confirmation */}
          {nlApplied && (
            <div className="mb-4 bg-green-50/80 border border-green-100 rounded-xl px-4 py-3 flex items-center justify-between">
              <p className="text-sm text-green-800">
                Pre-filled from: <span className="font-medium">&ldquo;{nlInput}&rdquo;</span> &mdash; review and adjust below.
              </p>
              <button
                onClick={handleReset}
                className="text-xs text-green-700 hover:text-green-900 font-medium shrink-0 ml-3"
              >
                Clear
              </button>
            </div>
          )}

          {/* Structured form */}
          <form onSubmit={handleSearch} className="bg-white border border-gray-200/80 rounded-2xl p-6 sm:p-8 mb-8 shadow-sm">
            <div className="grid sm:grid-cols-2 gap-5 mb-6">
              <div>
                <label htmlFor="eventType" className="block text-xs font-medium text-gray-500 mb-1.5">
                  Event type *
                </label>
                <select
                  id="eventType"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as EventType | "")}
                  className="w-full border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-300 transition-colors"
                  required
                >
                  <option value="">Select event type</option>
                  {EVENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="guestCount" className="block text-xs font-medium text-gray-500 mb-1.5">
                  Number of guests *
                </label>
                <input
                  id="guestCount"
                  type="number"
                  min={1}
                  max={1000}
                  placeholder="e.g. 40"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="w-full border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-300 transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="area" className="block text-xs font-medium text-gray-500 mb-1.5">
                  Preferred area
                </label>
                <select
                  id="area"
                  value={area}
                  onChange={(e) => setArea(e.target.value as Area | "")}
                  className="w-full border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-300 transition-colors"
                >
                  <option value="">Any area</option>
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dayType" className="block text-xs font-medium text-gray-500 mb-1.5">
                  Day type
                </label>
                <select
                  id="dayType"
                  value={dayType}
                  onChange={(e) => setDayType(e.target.value as "weekday" | "weekend")}
                  className="w-full border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-300 transition-colors"
                >
                  <option value="weekday">Weekday</option>
                  <option value="weekend">Weekend</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!canSearch}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Find venues
            </button>
          </form>
        </>
      )}

      {/* ─── Results ──────────────────────────────────────── */}
      {hasSearched && plan && (
        <div>
          {/* Summary bar */}
          <div className="flex items-center justify-between mb-6 bg-indigo-50/80 border border-indigo-100 rounded-2xl px-5 py-4">
            <div>
              <p className="text-sm font-medium text-indigo-900">
                {results.length > 0
                  ? `Found ${results.length} venue${results.length !== 1 ? "s" : ""} for your ${eventLabel.toLowerCase()} with ${guestCount} guests`
                  : `No venues match your ${eventLabel.toLowerCase()} for ${guestCount} guests`}
              </p>
              <p className="text-xs text-indigo-600 mt-0.5">
                {area ? `${area} \u00B7 ` : "All areas \u00B7 "}
                {dayType === "weekend" ? "Weekend" : "Weekday"}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={handleEdit}
                className="text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors"
              >
                Edit search
              </button>
              <button
                onClick={handleReset}
                className="text-sm text-indigo-500 hover:text-indigo-700 transition-colors"
              >
                New search
              </button>
            </div>
          </div>

          {/* Results list */}
          {results.length > 0 ? (
            <div className="space-y-4 pb-20">
              {results.map((sv, i) => (
                <ResultCard key={sv.venue.id} sv={sv} rank={i + 1} plan={plan} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg mb-2">No venues matched your criteria</p>
              <p className="text-sm mb-6">Try adjusting your guest count or selecting a different area.</p>
              <button
                onClick={handleReset}
                className="text-indigo-600 font-medium hover:text-indigo-800 text-sm"
              >
                &larr; Start over
              </button>
            </div>
          )}

          {/* Floating compare bar */}
          <CompareBar />
        </div>
      )}
    </div>
  );
}

/* ─── Suspense wrapper (required for useSearchParams) ──────── */

export default function PlanPage() {
  return (
    <Suspense>
      <PlanPageInner />
    </Suspense>
  );
}
