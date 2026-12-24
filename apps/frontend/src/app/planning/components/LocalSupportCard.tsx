"use client";

import { ExternalLink } from "lucide-react";

/** Points to official places to ask. Schemes change often, so no amounts are shown here. */
export default function LocalSupportCard({ city }: { city?: string }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg sm:text-xl font-medium text-amber-300">Rules and support to check</h3>
      <p className="text-gray-400 text-sm">Rules and schemes differ from place to place and change often. Before you pay anyone, ask {city ? `the municipal office in ${city}` : "your municipal office"}:</p>
      <ul className="list-disc pl-5 space-y-2 text-sm text-gray-300">
        <li>Is rainwater harvesting required for a home of this size?</li>
        <li>Is there a property tax rebate or a grant, and must it be approved before the work starts?</li>
        <li>Which documents, photos or inspections are needed?</li>
      </ul>
      <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-emerald-300">
        Search government schemes on myScheme <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
