"use client";

import { Download } from "lucide-react";
import { openPage } from "src/lib/printPage";
import type { Plan } from "../services/buildPlan";
import { buildPlanHtml } from "../services/planHtml";

export default function DownloadPlanPDF({ plan, city }: { plan: Plan; city: string }) {
  return (
    <button
      onClick={() => openPage(buildPlanHtml(plan, city), "raincheck-plan.html")}
      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition-all"
    >
      <Download className="w-5 h-5" /> Download Plan
    </button>
  );
}
