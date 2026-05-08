"use client";

import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Download, FileText, Sparkles, Lightbulb, AlertCircle } from "lucide-react";
import { useState } from "react";
import SummaryReport from "../ui/SummaryReport";
import { generateReport } from "../services/PdfReportGenerator";
import { useFeasibility } from "../context/FeasibilityContext";

export default function ResultsSection() {
  const { report, userLocation, governmentData } = useFeasibility();
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!report) return null;

  const fadeIn = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0 },
  };

  const rainfallData = report.charts?.monthlyRainfallTrend ?? [];
  const savingsData = report.charts?.costBenefitTrend ?? [];
  const aiVerdict = {
    verdict: report.aiGeneratedInsights?.verdict ?? null,
    message: report.aiGeneratedInsights?.message ?? null,
  };
  const recommendations = report.aiGeneratedInsights?.recommendations ?? [];

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);

    try {
      // 📊 Create professional report data
      const professionalData = {
        projectTitle: `Rainwater Harvesting Feasibility - ${report.summary?.city || "Your Location"}`,
        location: {
          city: report.summary?.city || userLocation?.city || "Unknown",
          state: userLocation?.state || "Unknown",
          coordinates: governmentData?.location?.coordinates || null,
        },
        reportDate: new Date().toLocaleDateString("en-IN"),
        generatedAt: new Date().toLocaleString("en-IN"),

        // 📈 Project Details
        projectDetails: {
          roofArea: report.userDetails?.roofArea_m2 || report.catchmentAnalysis?.effectiveCatchmentArea_m2,
          tankSize: report.summary?.tankSize_L,
          roofType: report.userDetails?.roofType || "Concrete",
          occupants: report.userDetails?.occupants || report.waterDemand?.dailyConsumption_L,
        },

        // 💧 Climate Data
        climateData: {
          annualRainfall: report.locationData?.averageAnnualRainfall_mm || report.summary?.annualRainfall_mm,
          monthlyRainfall: rainfallData,
          harvestableWater: report.catchmentAnalysis?.annualHarvestableWater_kL,
          netAnnualHarvest: report.catchmentAnalysis?.netAnnualHarvest_kL || report.summary?.annualHarvest_kL,
        },

        // 📊 Analysis Results
        analysisResults: {
          waterDemand: report.waterDemand?.annualDemand_L,
          coverage: report.summary?.coverage_percent,
          reliability: report.reliability,
          feasibilityScore: report.summary?.score,
          finalVerdict: report.summary?.finalVerdict || "Feasible",
        },

        // 💰 Financial Summary
        financialSummary: {
          installationCost: report.financials?.installationCost_INR,
          annualSavings: report.financials?.annualSavings_INR,
          paybackPeriod: report.financials?.paybackYears,
          roi: report.financials?.roi_percent,
          netSavings10yr: report.financials?.netSavings10yr,
          subsidyEligible: report.financials?.subsidyEligible,
          projectViability: report.summary?.finalVerdict,
        },

        // 🌱 Environmental Impact
        environmentalImpact: {
          groundwaterRecharge: report.environmentalImpact?.groundwaterRecharge_L,
          co2Saved: report.environmentalImpact?.co2Saved_tons_perYear,
          tankerTripsAvoided: report.environmentalImpact?.tankerTripsAvoided || 0,
          waterConserved: report.catchmentAnalysis?.netAnnualHarvest_kL,
        },

        // 💡 AI Insights & Recommendations
        aiInsights: {
          verdict: aiVerdict.verdict,
          message: aiVerdict.message,
          recommendations,
        },

        // 🏛️ Government Data Integration
        governmentDataSource: governmentData
          ? "India Meteorological Department (IMD) & State Subsidy Database"
          : "Default database",
        dataQuality: governmentData ? "Real government data" : "Mock data",
      };

      // 📄 Generate Professional PDF Report
      await generateReport(professionalData);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to download report";
      setDownloadError(errorMessage);
      console.error("Download error:", error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="results"
      className="min-h-screen py-8 sm:py-12 px-3 sm:px-6 text-gray-200 space-y-8 sm:space-y-12"
    >
      {/* Header */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.6 }}
        className="text-center space-y-2"
      >
        <h2 className="text-2xl sm:text-5xl font-extrabold bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-300 bg-clip-text text-transparent">
          Results Overview
        </h2>
        <p className="text-gray-400 text-sm sm:text-lg max-w-xl sm:max-w-2xl mx-auto leading-relaxed">
          A comprehensive summary of your rainwater harvesting performance, economic outcomes, and sustainability impact.
        </p>
      </motion.div>

      {/* Summary Section */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        transition={{ duration: 0.7 }}
        viewport={{ once: true }}
      >
        <SummaryReport data={report} />
      </motion.div>

      {/* AI Insights */}
      {aiVerdict.verdict && (
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="bg-[#1a1a1c]/80 border border-amber-400/10 rounded-xl p-6 text-center space-y-3"
        >
          <div className="flex justify-center">
            <div className="p-2 rounded-full bg-amber-400/10 ring-1 ring-amber-400/20">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-amber-400 via-emerald-400 to-amber-300 bg-clip-text text-transparent">
            {aiVerdict.verdict}
          </h3>
          <p className="text-gray-300 text-sm leading-relaxed px-2 max-w-2xl mx-auto">
            {aiVerdict.message}
          </p>
          <p className="text-[10px] text-gray-500 italic">
            ✦ AI analysis powered by Gemini
          </p>
        </motion.div>
      )}

      {/* Charts */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="grid md:grid-cols-2 gap-4 sm:gap-8"
      >
        <ChartCard title="Monthly Rainfall vs Harvested Water" accent="amber">
          <BarChart data={rainfallData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
            <XAxis dataKey="month" stroke="#aaa" tick={{ fontSize: 10 }} />
            <YAxis stroke="#aaa" tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1E1E20",
                border: "none",
                borderRadius: "6px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "10px" }} />
            <Bar dataKey="rainfall_mm" fill="#60a5fa" name="Rainfall (mm)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="netHarvest_L" fill="#fbbf24" name="Harvested (L)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>

        <ChartCard title="Projected Savings (5-Year)" accent="emerald">
          <AreaChart data={savingsData}>
            <defs>
              <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
            <XAxis dataKey="year" stroke="#aaa" tick={{ fontSize: 10 }} />
            <YAxis stroke="#aaa" tick={{ fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1E1E20",
                border: "none",
                borderRadius: "6px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "10px" }} />
            <Area
              type="monotone"
              dataKey="savings_INR"
              stroke="#34d399"
              fillOpacity={1}
              fill="url(#colorSavings)"
              name="Savings (₹)"
            />
          </AreaChart>
        </ChartCard>
      </motion.div>

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <motion.div
          variants={fadeIn}
          initial="hidden"
          whileInView="visible"
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="bg-[#161616]/80 border border-emerald-400/10 rounded-xl p-5 sm:p-8 shadow-md"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Lightbulb className="text-emerald-400 w-5 h-5" />
            <h3 className="text-lg sm:text-xl font-semibold text-emerald-300">
              AI Recommendations
            </h3>
          </div>
          <ul className="space-y-2 text-gray-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            {recommendations.map((rec: string, i: number) => (
              <li key={i} className="before:content-['•'] before:text-emerald-400 before:mr-2">
                {rec}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Download Report */}
      <motion.div
        variants={fadeIn}
        initial="hidden"
        whileInView="visible"
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="flex flex-col items-center text-center space-y-3 sm:space-y-5 pt-6 sm:pt-10"
      >
        <div className="flex items-center gap-2 sm:gap-3">
          <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400" />
          <h3 className="text-lg sm:text-2xl font-semibold text-amber-300">
            Download Full Report
          </h3>
        </div>
        <p className="text-gray-400 text-xs sm:text-base max-w-sm sm:max-w-lg">
          Get your detailed feasibility report with charts, AI insights, and sustainability metrics.
        </p>

        {/* Error message */}
        {downloadError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm w-full max-w-md"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {downloadError}
          </motion.div>
        )}

        <motion.button
          onClick={handleDownload}
          disabled={downloading}
          whileHover={{ scale: downloading ? 1 : 1.05 }}
          whileTap={{ scale: downloading ? 1 : 0.95 }}
          className="flex items-center gap-2 px-5 py-2 sm:px-8 sm:py-3 rounded-lg bg-amber-400 text-black font-semibold disabled:opacity-75 disabled:cursor-not-allowed hover:bg-amber-300 transition-all"
        >
          <Download className={`w-4 h-4 sm:w-5 sm:h-5 ${downloading ? "animate-bounce" : ""}`} />
          {downloading ? "Generating..." : "Download Report"}
        </motion.button>

        <p className="text-gray-500 text-xs">
          Your report will open in a new tab. You can also print it as PDF.
        </p>

        {/* Continue to Planning Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="pt-4 border-t border-gray-700"
        >
          <p className="text-gray-400 text-sm mb-4">Ready for implementation? Create your personalized plan:</p>
          <a href="/planning">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center justify-center gap-2 w-full px-6 py-3 rounded-lg bg-emerald-500 text-white font-semibold hover:bg-emerald-600 transition-all"
            >
              <span>Proceed to Planning →</span>
            </motion.button>
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* Chart Card */
function ChartCard({
  title,
  accent,
  children,
}: {
  title: string;
  accent: "amber" | "emerald";
  children: React.ReactNode;
}) {
  const color =
    accent === "amber"
      ? "text-amber-300 border-amber-400/10"
      : "text-emerald-300 border-emerald-400/10";

  return (
    <motion.div
      className={`bg-[#161616]/80 rounded-lg border ${color} p-3 sm:p-5 shadow-md`}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-sm sm:text-lg font-semibold mb-2 text-center">{title}</h3>
      <div className="h-[180px] sm:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
