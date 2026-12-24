"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getAnalysisState } from "src/lib/analysisStateManager";

// Components
import UserPreferenceForm from "./UserPreferenceForm";
import TankRecommendationCard from "./TankRecommendationCard";
import LocalSupportCard from "./LocalSupportCard";
import ContractorChecklist from "./ContractorChecklist";
import TimelineAndTasksBoard from "./TimelineAndTasksBoard";
import DownloadPlanPDF from "./DownloadPlanPDF";
import BudgetEstimator from "./BudgetEstimator";

// Services
import { buildPlan, type Plan, type Preferences } from "../services/buildPlan";

/**
 * PlanningLayout
 * Builds a plan from the saved analysis and the choices made here.
 */

// 🧼 Hydration-safe cleanup patch
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    // Remove unwanted injected attributes (by Grammarly, MS Editor, etc.)
    document
      .querySelectorAll("[fdprocessedid],[data-gramm],[data-ms-editor]")
      .forEach((el) => {
        el.removeAttribute("fdprocessedid");
        el.removeAttribute("data-gramm");
        el.removeAttribute("data-ms-editor");
      });
  });
}

export default function PlanningLayout() {
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = getAnalysisState();
    // Results saved before the tank comparison existed cannot be planned from
    if ((saved?.report as any)?.charts?.tankReliability) setAnalysis(saved);
    setMounted(true);
  }, []);

  const city = analysis?.input.city ?? "";
  const handleGeneratePlan = (preferences: Preferences) =>
    setPlan(buildPlan(analysis.report, analysis.input.installationCost_INR, preferences));

  // Show hydration loading
  if (!mounted) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-[Geist] text-gray-100">
        <div className="text-center py-20">
          <p className="text-gray-400">Loading...</p>
        </div>
      </main>
    );
  }

  if (!analysis) {
    return (
      <main className="max-w-xl mx-auto px-6 py-24 text-center space-y-6 text-gray-300">
        <h1 className="text-3xl font-semibold text-amber-300">Start with the analysis</h1>
        <p>The plan is built from your roof, rain and water use, so finish the analysis first.</p>
        <a href="/analysis" className="inline-block px-6 py-3 rounded-lg bg-amber-400 text-black font-semibold hover:bg-amber-300">
          Go to the analysis
        </a>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-[Geist] text-gray-100">
      {/* HEADER */}
      <header className="text-center mb-10 space-y-2">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl sm:text-5xl font-semibold bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent"
        >
          Implementation Plan
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-base"
        >
          Personalized roadmap to implement your Rainwater Harvesting System
        </motion.p>
      </header>

      {/* MAIN GRID */}
      <section className="grid md:grid-cols-3 gap-8">
        {/* LEFT SIDEBAR */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-1 backdrop-blur-md bg-[#0D0F10]/60 border border-[#1f2a26] p-6 rounded-2xl shadow-[0_0_25px_rgba(16,185,129,0.1)]"
        >
          <UserPreferenceForm onGenerate={handleGeneratePlan} />
        </motion.div>

        {/* RIGHT SECTION */}
        <div className="md:col-span-2 space-y-6">
          {/* 💡 Before Generation */}
          {!plan && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-8 rounded-2xl text-center text-gray-400 border border-white/10 bg-white/5 backdrop-blur-md"
            >
              <p>
                Adjust your preferences and click{" "}
                <span className="text-amber-300 font-medium">Generate Plan</span>{" "}
                to create your personalized rainwater harvesting roadmap.
              </p>
            </motion.div>
          )}

          {/* 🌧️ Plan Sections */}
          <AnimatePresence>
            {plan && (
              <>
                {/* Tank Recommendation */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl p-6 backdrop-blur-md bg-[#0F1412]/60 border border-[#1f2a26] hover:border-emerald-500/30 transition-all"
                >
                  <TankRecommendationCard analysis={analysis} plan={plan} />
                </motion.div>

                {/* Budget Estimator */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-2xl p-6 backdrop-blur-md bg-[#0F1412]/60 border border-[#1f2a26] hover:border-amber-400/30 transition-all"
                >
                  <BudgetEstimator plan={plan} />
                </motion.div>

                {/* Rules and support */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl p-6 backdrop-blur-md bg-[#0F1412]/60 border border-[#1f2a26] hover:border-amber-500/30 transition-all"
                >
                  <LocalSupportCard city={city} />
                </motion.div>

                {/* Contractors */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-2xl p-6 backdrop-blur-md bg-[#0F1412]/60 border border-[#1f2a26] hover:border-emerald-400/30 transition-all"
                >
                  <ContractorChecklist city={city} />
                </motion.div>

                {/* Timeline */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="rounded-2xl p-6 backdrop-blur-md bg-[#0F1412]/60 border border-[#1f2a26] hover:border-sky-400/30 transition-all"
                >
                  <TimelineAndTasksBoard plan={plan} />
                </motion.div>

                {/* CTA Footer */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-wrap gap-3 justify-end"
                >
                  <DownloadPlanPDF plan={plan} city={city || "your home"} />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}
