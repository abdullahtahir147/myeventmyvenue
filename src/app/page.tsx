"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { parseEventDescription, EXAMPLE_PROMPTS } from "@/lib/nl-parser";
import { EventType } from "@/types/venue";

/* ─── Event type cards ─────────────────────────────────────── */

const EVENT_CARDS: { label: string; query: string; icon: string }[] = [
  { label: "Comedy Nights", query: "Comedy night for 40 people", icon: "\uD83C\uDFA4" },
  { label: "Birthday Parties", query: "Birthday party for 30 guests", icon: "\uD83C\uDF82" },
  { label: "Workshops", query: "Workshop for 15 people", icon: "\uD83D\uDEE0\uFE0F" },
  { label: "Networking", query: "Networking event for 50 people", icon: "\uD83E\uDD1D" },
  { label: "Meetups & Talks", query: "Meetup for 35 people", icon: "\uD83D\uDCAC" },
  { label: "Live Music", query: "Live music night for 60 people", icon: "\uD83C\uDFB5" },
  { label: "Private Dining", query: "Dinner for 20 guests", icon: "\uD83C\uDF7D\uFE0F" },
  { label: "Pop-ups", query: "Pop-up event for 40 people", icon: "\uD83C\uDFA8" },
];

/* ─── Page ─────────────────────────────────────────────────── */

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function go(text: string) {
    const parsed = parseEventDescription(text);
    const params = new URLSearchParams();
    if (text.trim()) params.set("q", text.trim());
    if (parsed.eventType) params.set("eventType", parsed.eventType);
    if (parsed.guestCount) params.set("guests", String(parsed.guestCount));
    if (parsed.area) params.set("area", parsed.area);
    if (parsed.dayType) params.set("dayType", parsed.dayType);
    router.push(`/plan?${params.toString()}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) go(query);
  }

  return (
    <div>
      {/* ─── Hero ──────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 pt-20 sm:pt-28 pb-20 text-center">
        <h1 className="text-4xl sm:text-[2.85rem] font-extrabold tracking-tight text-gray-900 leading-[1.1] mb-5">
          London&rsquo;s <span className="text-indigo-600">Nichest</span> Venue Finder
        </h1>
        <p className="text-[17px] text-gray-500 max-w-lg mx-auto leading-relaxed mb-10">
          Whether it&rsquo;s for 5 or 500, find a place that&rsquo;s warm,
          that&rsquo;s affordable and made for you&hellip; in 2 minutes.
        </p>

        {/* Search input — elevated */}
        <form onSubmit={handleSubmit} className="max-w-xl mx-auto">
          <div className="flex gap-2 bg-white rounded-2xl p-1.5 shadow-[0_2px_20px_-4px_rgba(0,0,0,0.1)] border border-gray-200/60">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Describe your event &mdash; e.g. comedy night for 40 in Shoreditch"
              className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Find venues
            </button>
          </div>
        </form>

        {/* Example chips */}
        <div className="flex flex-wrap justify-center gap-2 mt-5 max-w-xl mx-auto">
          {EXAMPLE_PROMPTS.slice(0, 5).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => go(ex)}
              className="text-xs text-gray-500 bg-white hover:bg-indigo-50 hover:text-indigo-600 px-3 py-1.5 rounded-full transition-colors border border-gray-200/60 hover:border-indigo-200 shadow-sm"
            >
              {ex}
            </button>
          ))}
        </div>

        {/* Secondary link */}
        <p className="mt-7 text-sm text-gray-400">
          or{" "}
          <Link href="/venues" className="text-indigo-600 hover:text-indigo-700 font-medium">
            browse all venues
          </Link>
        </p>
      </section>

      {/* ─── Browse by event type ──────────────────────────── */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <h2 className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-7">
          Popular event types
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {EVENT_CARDS.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => go(card.query)}
              className="flex flex-col items-center gap-2.5 bg-white border border-gray-200/60 rounded-2xl px-4 py-6 hover:border-indigo-300 hover:shadow-md transition-all group cursor-pointer"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{card.icon}</span>
              <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 transition-colors">{card.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ─── Trust line ────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <div className="border-t border-gray-200/60 pt-10 text-center">
          <p className="text-sm text-gray-400 max-w-lg mx-auto leading-relaxed">
            62 curated East London venues with real pricing, capacity data, and event fit scores.
            No sign-up required. Always free.
          </p>
        </div>
      </section>
    </div>
  );
}
