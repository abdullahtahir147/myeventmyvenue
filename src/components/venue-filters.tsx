"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { AREAS, EVENT_TYPES, PRICE_LEVELS, CAPACITY_OPTIONS, SORT_OPTIONS } from "@/lib/constants";

export function VenueFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/venues?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => router.push("/venues");

  const hasFilters = searchParams.toString().length > 0;

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
        <input
          type="text"
          placeholder="Search venues..."
          defaultValue={searchParams.get("search") ?? ""}
          onChange={(e) => updateParam("search", e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Area</label>
        <select
          value={searchParams.get("area") ?? ""}
          onChange={(e) => updateParam("area", e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All areas</option>
          {AREAS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Capacity</label>
        <select
          value={searchParams.get("capacity") ?? ""}
          onChange={(e) => updateParam("capacity", e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Any size</option>
          {CAPACITY_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Price</label>
        <select
          value={searchParams.get("priceLevel") ?? ""}
          onChange={(e) => updateParam("priceLevel", e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Any price</option>
          {PRICE_LEVELS.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Event type</label>
        <select
          value={searchParams.get("eventType") ?? ""}
          onChange={(e) => updateParam("eventType", e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All types</option>
          {EVENT_TYPES.map((e) => (
            <option key={e.value} value={e.value}>{e.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">Sort</label>
        <select
          value={searchParams.get("sort") ?? "best-fit"}
          onChange={(e) => updateParam("sort", e.target.value === "best-fit" ? "" : e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {SORT_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      {hasFilters && (
        <button
          onClick={clearAll}
          className="text-sm text-indigo-600 hover:text-indigo-800 underline underline-offset-2 pb-2"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
