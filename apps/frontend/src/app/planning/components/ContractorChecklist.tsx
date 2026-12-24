"use client";

import { MapPin } from "lucide-react";

const QUESTIONS = [
  "How many rainwater systems have you built nearby, and can I visit one?",
  "Is the first-flush unit, filter and overflow pipe part of the price?",
  "Who checks that the ground or roof can carry a full tank?",
  "What does the warranty cover, and for how long?",
];

/** Helps people find and compare contractors themselves. RainCheck does not list or recommend companies. */
export default function ContractorChecklist({ city }: { city?: string }) {
  const search = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`rainwater harvesting contractor ${city ?? ""}`.trim())}`;

  return (
    <div className="space-y-4">
      <h3 className="text-lg sm:text-xl font-medium text-emerald-300">Finding a contractor</h3>
      <p className="text-gray-400 text-sm">Get at least three written quotes. RainCheck does not recommend companies. Ask each one:</p>
      <ul className="list-disc pl-5 space-y-2 text-sm text-gray-300">
        {QUESTIONS.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
      <a href={search} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-emerald-300">
        <MapPin className="h-4 w-4" /> Search on Google Maps{city ? ` near ${city}` : ""}
      </a>
    </div>
  );
}
