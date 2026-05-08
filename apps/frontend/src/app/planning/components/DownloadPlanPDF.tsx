"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { generatePlanningPdf } from "../services/PlanningPdfGenerator";

export default function DownloadPlanPDF({
  plan,
  preferences,
  analysis,
}: {
  plan?: any;
  preferences?: any;
  analysis?: any;
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    if (!plan || !analysis) {
      setError("Plan or analysis data missing");
      return;
    }

    setDownloading(true);
    setError(null);

    try {
      await generatePlanningPdf({
        analysis,
        plan,
        preferences,
        generatedAt: new Date().toLocaleString(),
      });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to generate PDF";
      setError(errorMsg);
      console.error("Download error:", err);
    } finally {
      setDownloading(false);
    }
  }

  if (!plan) {
    return null;
  }

  return (
    <motion.div className="flex flex-col items-center gap-2">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm"
        >
          {error}
        </motion.div>
      )}
      <motion.button
        onClick={handleDownload}
        disabled={downloading}
        whileHover={{ scale: downloading ? 1 : 1.05 }}
        whileTap={{ scale: downloading ? 1 : 0.95 }}
        className="flex items-center gap-2 px-6 py-2 rounded-xl bg-emerald-400 text-black font-semibold disabled:opacity-75 disabled:cursor-not-allowed hover:bg-emerald-300 transition-all shadow-lg"
      >
        <Download className={`w-5 h-5 ${downloading ? "animate-bounce" : ""}`} />
        {downloading ? "Generating..." : "Download Plan"}
      </motion.button>
    </motion.div>
  );
}
