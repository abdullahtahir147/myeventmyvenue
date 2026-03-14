"use client";

import { useState } from "react";
import { AREAS, EVENT_TYPES, PRICE_LEVELS } from "@/lib/constants";

export default function SubmitPage() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-4xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanks for submitting!</h1>
        <p className="text-gray-500">
          We&apos;ll review your venue and add it to the directory soon.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Submit a Venue</h1>
      <p className="text-gray-500 text-sm mb-8">
        Know a great event space in East London? Tell us about it.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          // V0: log to console. V1: POST to API
          console.log("Venue submission:", Object.fromEntries(data));
          setSubmitted(true);
        }}
        className="space-y-5"
      >
        <Field label="Venue name" name="name" required />
        <Field label="Address" name="address" required />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Area</label>
          <select name="area" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="">Select area</option>
            {AREAS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Min capacity" name="capacity_min" type="number" />
          <Field label="Max capacity" name="capacity_max" type="number" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price level</label>
          <select name="price_level" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
            {PRICE_LEVELS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Event types</label>
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map((e) => (
              <label key={e.value} className="flex items-center gap-1.5 text-sm text-gray-600">
                <input type="checkbox" name="event_types" value={e.value} className="rounded" />
                {e.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            placeholder="Tell us about the venue..."
          />
        </div>

        <Field label="Contact email" name="contact_email" type="email" />
        <Field label="Website URL" name="contact_url" type="url" placeholder="https://" />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Additional notes</label>
          <textarea
            name="notes"
            rows={2}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            placeholder="E.g. private room available, good for comedy..."
          />
        </div>

        <button
          type="submit"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors w-full"
        >
          Submit Venue
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
      />
    </div>
  );
}
