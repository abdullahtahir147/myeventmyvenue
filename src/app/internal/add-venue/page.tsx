"use client";

import { useState } from "react";
import {
  buildVenue,
  AREA_OPTIONS,
  PRICE_LEVEL_OPTIONS,
  PRICING_MODEL_OPTIONS,
  EVENT_TYPE_OPTIONS,
  BEST_FOR_OPTIONS,
} from "@/lib/venue-builder";
import type { Area, PriceLevel, PricingModel, EventType, BestFor } from "@/types/venue";

function Sel({ label, id, value, onChange, options }: {
  label: string; id: string; value: string;
  onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
        <option value="">–</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Inp({ label, id, value, onChange, type = "text", placeholder = "" }: {
  label: string; id: string; value: string;
  onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
    </div>
  );
}

function Checks<T extends string>({ label, options, selected, toggle }: {
  label: string; options: T[]; selected: T[]; toggle: (v: T) => void;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={o} type="button" onClick={() => toggle(o)}
            className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
              selected.includes(o) ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"
            }`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function AddVenuePage() {
  const [name, setName] = useState("");
  const [area, setArea] = useState<Area | "">("");
  const [address, setAddress] = useState("");
  const [capMin, setCapMin] = useState("");
  const [capMax, setCapMax] = useState("");
  const [priceLevel, setPriceLevel] = useState<PriceLevel | "">("");
  const [pricingModel, setPricingModel] = useState<PricingModel | "">("");
  const [minimumSpend, setMinimumSpend] = useState("");
  const [hireFee, setHireFee] = useState("");
  const [perPersonRate, setPerPersonRate] = useState("");
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  const [bestFor, setBestFor] = useState<BestFor[]>([]);
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactUrl, setContactUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [nearestStation, setNearestStation] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  function toggleList<T>(list: T[], item: T, set: (v: T[]) => void) {
    set(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  function generate() {
    if (!name || !area || !address || !capMin || !capMax || !priceLevel) {
      setOutput("// Fill in all required fields (name, area, address, capacity, price level)");
      return;
    }
    const venue = buildVenue({
      name, area: area as Area, address,
      capacity_min: Number(capMin), capacity_max: Number(capMax),
      price_level: priceLevel as PriceLevel,
      event_types: eventTypes,
      best_for: bestFor,
      description, contact_email: contactEmail, contact_url: contactUrl, notes,
      pricing_model: pricingModel ? pricingModel as PricingModel : undefined,
      minimum_spend: minimumSpend ? Number(minimumSpend) : undefined,
      hire_fee: hireFee ? Number(hireFee) : undefined,
      per_person_rate: perPersonRate ? Number(perPersonRate) : undefined,
      details: nearestStation ? { nearest_station: nearestStation } : undefined,
    });
    setOutput(JSON.stringify(venue, null, 2));
    setCopied(false);
  }

  function copy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Add Venue (Internal)</h1>
      <p className="text-sm text-gray-400 mb-6">Generate a valid venue JSON object to paste into venues.ts</p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <Inp label="Name *" id="name" value={name} onChange={setName} placeholder="The Venue Name" />
        <Sel label="Area *" id="area" value={area} onChange={(v) => setArea(v as Area | "")}
          options={AREA_OPTIONS.map((a) => ({ value: a, label: a }))} />
        <div className="sm:col-span-2">
          <Inp label="Address *" id="address" value={address} onChange={setAddress} placeholder="123 Street, E1 6AA" />
        </div>
        <Inp label="Capacity min *" id="capMin" value={capMin} onChange={setCapMin} type="number" />
        <Inp label="Capacity max *" id="capMax" value={capMax} onChange={setCapMax} type="number" />
        <Sel label="Price level *" id="priceLevel" value={priceLevel} onChange={(v) => setPriceLevel(v as PriceLevel | "")}
          options={PRICE_LEVEL_OPTIONS.map((p) => ({ value: p, label: p }))} />
        <Sel label="Pricing model" id="pricingModel" value={pricingModel} onChange={(v) => setPricingModel(v as PricingModel | "")}
          options={PRICING_MODEL_OPTIONS.map((p) => ({ value: p, label: p }))} />
        {pricingModel === "minimum_spend" && <Inp label="Minimum spend (£)" id="ms" value={minimumSpend} onChange={setMinimumSpend} type="number" />}
        {pricingModel === "hire_fee" && <Inp label="Hire fee (£)" id="hf" value={hireFee} onChange={setHireFee} type="number" />}
        {pricingModel === "per_person" && <Inp label="Per person rate (£)" id="pp" value={perPersonRate} onChange={setPerPersonRate} type="number" />}
        <Inp label="Contact email" id="email" value={contactEmail} onChange={setContactEmail} />
        <Inp label="Contact URL" id="url" value={contactUrl} onChange={setContactUrl} />
        <Inp label="Nearest station" id="station" value={nearestStation} onChange={setNearestStation} />
        <div className="sm:col-span-2">
          <label htmlFor="desc" className="block text-xs font-medium text-gray-500 mb-1">Description</label>
          <textarea id="desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="sm:col-span-2">
          <Inp label="Notes" id="notes" value={notes} onChange={setNotes} placeholder="Standout note for this venue" />
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <Checks label="Event types" options={EVENT_TYPE_OPTIONS} selected={eventTypes}
          toggle={(v) => toggleList(eventTypes, v, setEventTypes)} />
        <Checks label="Best for" options={BEST_FOR_OPTIONS} selected={bestFor}
          toggle={(v) => toggleList(bestFor, v, setBestFor)} />
      </div>

      <button onClick={generate}
        className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors mb-4">
        Generate JSON
      </button>

      {output && (
        <div className="relative">
          <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs overflow-x-auto max-h-96">{output}</pre>
          <button onClick={copy}
            className="absolute top-2 right-2 text-xs bg-white border border-gray-200 rounded px-2 py-1 hover:bg-gray-50">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
