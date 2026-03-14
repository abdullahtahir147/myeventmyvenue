"use client";

import Link from "next/link";
import { useShortlist } from "./shortlist-provider";
import { useCompare } from "./compare-provider";

export function Header() {
  const { count } = useShortlist();
  const { count: compareCount } = useCompare();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200/60">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight text-gray-900">
          MyEvent<span className="text-indigo-600">MyVenue</span>
        </Link>
        <nav className="flex items-center gap-1 text-[13px] font-medium text-gray-500">
          <Link href="/venues" className="px-3 py-1.5 rounded-lg hover:text-gray-900 hover:bg-gray-100/60 transition-colors">
            Browse
          </Link>
          <Link href="/plan" className="px-3 py-1.5 rounded-lg hover:text-gray-900 hover:bg-gray-100/60 transition-colors">
            Plan Event
          </Link>
          <Link href="/submit" className="px-3 py-1.5 rounded-lg hover:text-gray-900 hover:bg-gray-100/60 transition-colors">
            Submit Venue
          </Link>
          <span className="w-px h-4 bg-gray-200 mx-1" />
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:text-gray-900 hover:bg-gray-100/60 transition-colors"
          >
            Compare
            {compareCount > 0 && (
              <span className="bg-indigo-600 text-white text-[10px] font-semibold rounded-full w-[18px] h-[18px] flex items-center justify-center leading-none">
                {compareCount}
              </span>
            )}
          </Link>
          <Link
            href="/shortlist"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:text-gray-900 hover:bg-gray-100/60 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            {count > 0 && (
              <span className="bg-indigo-600 text-white text-[10px] font-semibold rounded-full w-[18px] h-[18px] flex items-center justify-center leading-none">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
