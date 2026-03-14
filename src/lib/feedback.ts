/**
 * Lightweight feedback abstraction layer.
 * Stores feedback in localStorage for now.
 * Swap submitFeedback() internals for an API call when ready.
 */

import { EventPlan } from "@/lib/venue-scorer";

export type FeedbackType = "useful" | "too-expensive" | "wrong-fit";

export interface FeedbackEntry {
  venueId: string;
  eventPlan: EventPlan;
  feedback: FeedbackType;
  timestamp: number;
}

const STORAGE_KEY = "memv-feedback";

function readAll(): FeedbackEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(entries: FeedbackEntry[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

/** Record a single piece of feedback. */
export function submitFeedback(entry: FeedbackEntry): void {
  const all = readAll();
  all.push(entry);
  writeAll(all);
}

/** Read all recorded feedback (for future analytics). */
export function getFeedback(): FeedbackEntry[] {
  return readAll();
}

/** Clear all feedback data. */
export function clearFeedback(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
