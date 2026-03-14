import { EventType, Area } from "@/types/venue";
import { AREAS } from "@/lib/constants";
import { findArchetype } from "@/lib/event-types";

/**
 * Result of parsing a natural language event description.
 * Fields are optional — only populated if confidently extracted.
 */
export interface ParsedEvent {
  eventType?: EventType;
  guestCount?: number;
  area?: Area;
  dayType?: "weekday" | "weekend";
}

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "weekday", "midweek"];
const WEEKEND_DAYS = ["saturday", "sunday", "weekend"];

/**
 * Simple deterministic parser for natural language event descriptions.
 * Uses regex patterns and keyword matching — no AI/LLM.
 *
 * Examples:
 *   "Comedy night for 40 people in Shoreditch on Wednesday"
 *   "Birthday drinks for 25 guests in Hackney"
 *   "Workshop for 12 people"
 */
export function parseEventDescription(input: string): ParsedEvent {
  const result: ParsedEvent = {};
  const lower = input.toLowerCase().trim();

  // 1. Extract guest count
  //    Patterns: "for 40 people", "40 guests", "for 40", "group of 40"
  const guestPatterns = [
    /(?:for|with|of)\s+(\d+)\s*(?:people|guests|pax|persons?|attendees)?/i,
    /(\d+)\s*(?:people|guests|pax|persons?|attendees)/i,
    /(?:group|party)\s+(?:of\s+)?(\d+)/i,
  ];

  for (const pat of guestPatterns) {
    const match = input.match(pat);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > 0 && n <= 2000) {
        result.guestCount = n;
        break;
      }
    }
  }

  // 2. Extract area (match against known areas)
  for (const area of AREAS) {
    if (lower.includes(area.toLowerCase())) {
      result.area = area;
      break;
    }
  }

  // 3. Extract day type
  for (const day of WEEKEND_DAYS) {
    if (lower.includes(day)) {
      result.dayType = "weekend";
      break;
    }
  }
  if (!result.dayType) {
    for (const day of WEEKDAYS) {
      if (lower.includes(day)) {
        result.dayType = "weekday";
        break;
      }
    }
  }

  // 4. Extract event type via archetype matching
  const arch = findArchetype(lower);
  if (arch) {
    result.eventType = arch.mapsTo;
  }

  return result;
}

/**
 * Example prompts for the planner NL input.
 */
export const EXAMPLE_PROMPTS = [
  "Comedy night for 40 people in Shoreditch",
  "Birthday drinks for 25 guests in Hackney",
  "Networking event for 60 people",
  "Workshop for 12 people in Bethnal Green",
  "Live music night for 80 people on Saturday",
  "Dinner for 20 guests in Dalston",
];
