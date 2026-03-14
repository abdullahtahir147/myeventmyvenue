import { EventType } from "@/types/venue";

/**
 * Canonical event archetypes — the source of truth for all event types
 * the platform understands.
 *
 * Each archetype maps to an existing EventType used by the scorer/data layer.
 * This lets us support a richer vocabulary without changing venue data.
 */

export interface EventArchetype {
  id: string;
  label: string;
  /** The underlying EventType used for scoring & matching */
  mapsTo: EventType;
  /** Keywords that should trigger this archetype in NL input */
  keywords: string[];
}

export const EVENT_ARCHETYPES: EventArchetype[] = [
  // ── Celebrations ──
  { id: "birthday_party", label: "Birthday Party", mapsTo: "birthday", keywords: ["birthday", "bday"] },
  { id: "anniversary", label: "Anniversary", mapsTo: "birthday", keywords: ["anniversary"] },
  { id: "baby_shower", label: "Baby Shower", mapsTo: "birthday", keywords: ["baby shower", "shower"] },
  { id: "private_party", label: "Private Party", mapsTo: "birthday", keywords: ["party", "private party", "house party", "celebration"] },

  // ── Comedy & performance ──
  { id: "small_comedy_night", label: "Comedy Night", mapsTo: "comedy", keywords: ["comedy", "comedy night", "comedy show", "funny"] },
  { id: "standup_show", label: "Stand-up Show", mapsTo: "comedy", keywords: ["standup", "stand-up", "stand up", "open mic comedy"] },
  { id: "spoken_word", label: "Spoken Word", mapsTo: "comedy", keywords: ["spoken word", "poetry", "poetry night", "slam"] },

  // ── Music ──
  { id: "live_music_small", label: "Live Music", mapsTo: "music", keywords: ["live music", "gig", "band", "acoustic", "music night", "dj set", "dj"] },

  // ── Professional ──
  { id: "networking_event", label: "Networking Event", mapsTo: "networking", keywords: ["networking", "mixer", "social", "professional"] },
  { id: "startup_meetup", label: "Startup Meetup", mapsTo: "meetup", keywords: ["startup", "meetup", "meet up", "meet-up", "founders"] },
  { id: "talk_event", label: "Talk / Lecture", mapsTo: "meetup", keywords: ["talk", "lecture", "fireside", "q&a", "speaker"] },
  { id: "panel_event", label: "Panel Discussion", mapsTo: "meetup", keywords: ["panel", "discussion", "debate", "roundtable"] },

  // ── Learning ──
  { id: "workshop", label: "Workshop", mapsTo: "workshop", keywords: ["workshop", "class", "seminar", "training", "bootcamp", "hackathon"] },

  // ── Social ──
  { id: "drinks_gathering", label: "Drinks Gathering", mapsTo: "birthday", keywords: ["drinks", "after work", "after-work", "happy hour", "casual drinks"] },
  { id: "book_club", label: "Book Club", mapsTo: "community", keywords: ["book club", "reading group", "book"] },

  // ── Dining ──
  { id: "small_dinner_event", label: "Dinner Event", mapsTo: "private-dining", keywords: ["dinner", "supper", "supper club", "private dining", "tasting"] },

  // ── Community ──
  { id: "community_event", label: "Community Event", mapsTo: "community", keywords: ["community", "charity", "fundraiser", "pop up market"] },

  // ── Corporate ──
  { id: "corporate_event", label: "Corporate Event", mapsTo: "corporate", keywords: ["corporate", "company", "team building", "offsite", "away day"] },

  // ── Exhibition ──
  { id: "exhibition", label: "Exhibition", mapsTo: "exhibition", keywords: ["exhibition", "art show", "gallery", "showcase", "display"] },

  // ── Pop-up ──
  { id: "pop_up", label: "Pop-up", mapsTo: "pop-up", keywords: ["pop-up", "popup", "pop up", "takeover"] },
];

/**
 * Find the best matching archetype for a search term.
 * Returns the archetype or undefined if no match found.
 */
export function findArchetype(term: string): EventArchetype | undefined {
  const lower = term.toLowerCase().trim();

  // Try exact keyword match first (longer keywords first for specificity)
  const sorted = [...EVENT_ARCHETYPES].sort(
    (a, b) => Math.max(...b.keywords.map((k) => k.length)) - Math.max(...a.keywords.map((k) => k.length))
  );

  for (const arch of sorted) {
    for (const kw of arch.keywords.sort((a, b) => b.length - a.length)) {
      if (lower.includes(kw)) return arch;
    }
  }

  return undefined;
}

/**
 * Get all unique EventType values that the archetype system covers.
 */
export function getArchetypeEventTypes(): EventType[] {
  const set = new Set(EVENT_ARCHETYPES.map((a) => a.mapsTo));
  return Array.from(set);
}
