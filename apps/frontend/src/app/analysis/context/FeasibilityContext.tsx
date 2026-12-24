"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { generateFeasibilityReport } from "../lib/feasibility";
import { getInsights } from "../lib/insights";
import type { FeasibilityInput, FeasibilityReport } from "../lib/report";
import {
  getAnalysisState,
  saveAnalysisState,
  createAnalysisSession,
  updateAnalysisReport,
} from "src/lib/analysisStateManager";
import { governmentDataService, type GovernmentData } from "src/services/GovernmentDataService";

/* ---------------------------------------------
   🧮 Default Input
--------------------------------------------- */
const defaultInput: FeasibilityInput = {
  roofArea_m2: 120,
  annualRainfall_mm: 850,
  tankSize_L: 8000,
  householdSize: 4,
  avgDailyUse_L: 135,
  roofType: "Concrete",
  installationCost_INR: 36000,
  waterCost_INR_L: 0.02,
  city: "Noida",
};

/* ---------------------------------------------
   🧠 Context Setup
--------------------------------------------- */
interface FeasibilityValue {
  input: FeasibilityInput;
  setInput: (change: FeasibilityInput | ((previous: FeasibilityInput) => FeasibilityInput)) => void;
  report: FeasibilityReport | null;
  recommendations: string[];
  loading: boolean;
  /** True when the report was made */
  generateReport: () => Promise<boolean>;
  sessionId: string;
  userLocation: { city: string; state: string } | null;
  governmentData: GovernmentData | null;
  locationLoading: boolean;
  /** True when the place was found */
  detectLocation: () => Promise<boolean>;
}

const FeasibilityContext = createContext<FeasibilityValue | null>(null);

export function FeasibilityProvider({ children }: { children: React.ReactNode }) {
  const [input, setInput] = useState<FeasibilityInput>(defaultInput);
  const [report, setReport] = useState<FeasibilityReport | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [userLocation, setUserLocation] = useState<{ city: string; state: string } | null>(null);
  const [governmentData, setGovernmentData] = useState<GovernmentData | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  // ✅ Initialize from localStorage on mount and detect location
  useEffect(() => {
    const savedState = getAnalysisState();
    if (savedState) {
      setInput(savedState.input);
      // An analysis that was started but not finished has no report yet
      if (savedState.report.summary) setReport(savedState.report as FeasibilityReport);
      setRecommendations(savedState.recommendations);
      setSessionId(savedState.id);
    }

    // 🌍 Auto-detect user location on mount (silent, non-blocking).
    // A restored analysis keeps its own place and rainfall.
    detectLocationAndFetchData(!savedState);
  }, []);

  // ✅ Detect location and fetch government data
  const detectLocationAndFetchData = async (useResult = true) => {
    try {
      setLocationLoading(true);
      const location = await governmentDataService.getUserLocation();
      const govData = await governmentDataService.getCompleteGovernmentData(location);
      setGovernmentData(govData);

      if (useResult && govData?.location?.city && govData?.location?.state) {
        setUserLocation({
          city: govData.location.city,
          state: govData.location.state,
        });

        // Update input with real rainfall data from government source
        setInput((prev) => ({
          ...prev,
          city: govData.location.city,
          annualRainfall_mm: govData.rainfall?.annualRainfall_mm || prev.annualRainfall_mm,
        }));
      }
      return true;
    } catch (err) {
      console.warn("⚠️ Location detection failed, using defaults:", err);
      return false;
    } finally {
      setLocationLoading(false);
    }
  };

  /* ---------------------------------------------
     ⚙️ Generate Full Feasibility Report
  --------------------------------------------- */
  const generateReport = async () => {
    setLoading(true);
    try {
      // Step 1: Create or update analysis session
      let analysisSId = sessionId;
      if (!analysisSId) {
        const newSession = createAnalysisSession(input);
        analysisSId = newSession.id;
        setSessionId(analysisSId);
      }

      // Step 2: Work out the water, money and score. Real daily rain is used when it matches the figure on screen.
      const rainfall = governmentData?.rainfall;
      const isRealRain = rainfall && rainfall.annualRainfall_mm === input.annualRainfall_mm;
      const realRain = isRealRain
        ? {
            dailyRain_mm: rainfall.dailyRain_mm,
            monthlyRain_mm: rainfall.monthlyData.map((m) => m.rainfall_mm),
          }
        : {};
      const baseReport = generateFeasibilityReport({ ...input, ...realRain });
      const biggerTank = generateFeasibilityReport({ ...input, ...realRain, tankSize_L: input.tankSize_L * 2 });

      // Step 3: Advice in words, from the server
      const insights = await getInsights({
        score: baseReport.score,
        annualRainfall_mm: input.annualRainfall_mm,
        roofArea_m2: input.roofArea_m2,
        tankSize_L: input.tankSize_L,
        coverage_percent: baseReport.summary.coverage_percent,
        daysCovered_percent: baseReport.reliability.reliability_percent,
        biggerTankDays_percent: biggerTank.reliability.reliability_percent,
        usedWater_L: baseReport.hydrology.usedWater_L,
        overflow_L: baseReport.hydrology.overflowLoss_L,
        annualSavings_INR: baseReport.financials.annualSavings_INR,
        paybackYears: baseReport.financials.paybackYears ?? 0,
      });

      // Step 4: Merge everything into a clean, standardized object
      const mergedReport: FeasibilityReport = {
        reportId: `RWH-${new Date().getFullYear()}-${input.city.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,

        userDetails: {
          city: input.city,
          occupants: input.householdSize,
          roofType: input.roofType,
          roofArea_m2: input.roofArea_m2,
        },

        locationData: {
          city: input.city,
          averageAnnualRainfall_mm: input.annualRainfall_mm,
          rainfallSource: isRealRain ? rainfall.source : null,
        },

        hydrology: baseReport.hydrology,

        catchmentAnalysis: {
          effectiveCatchmentArea_m2: input.roofArea_m2,
          runoffCoefficient: baseReport.hydrology.runoffCoefficient,
          annualHarvestableWater_kL: baseReport.hydrology.annualHarvestable_L / 1000,
          netAnnualHarvest_kL: baseReport.hydrology.netAnnualHarvest_L / 1000,
          tankSize_L: input.tankSize_L,
        },

        waterDemand: {
          dailyConsumption_L: input.householdSize * input.avgDailyUse_L,
          annualDemand_L: baseReport.summary.annualDemand_kL * 1000,
          avgDailyUse_L: input.avgDailyUse_L,
        },

        financials: {
          installationCost_INR: input.installationCost_INR,
          annualSavings_INR: baseReport.financials.annualSavings_INR,
          paybackYears: baseReport.financials.paybackYears,
          roi_percent: baseReport.financials.roi_percent,
          netSavings10yr: baseReport.financials.netSavings10yr,
        },

        environmentalImpact: {
          co2Saved_tons_perYear: baseReport.environmentalImpact.co2Saved_tons_perYear,
          tankerTripsAvoided: baseReport.environmentalImpact.tankerTripsAvoided,
        },

        reliability: baseReport.reliability,

        climateTrend: baseReport.climateTrend,

        charts: baseReport.charts,

        summary: {
          city: input.city,
          roofArea_m2: input.roofArea_m2,
          annualRainfall_mm: input.annualRainfall_mm,
          annualHarvest_kL: baseReport.summary.annualHarvest_kL,
          annualDemand_kL: baseReport.summary.annualDemand_kL,
          coverage_percent: baseReport.summary.coverage_percent,
          roi_percent: baseReport.summary.roi_percent,
          payback_years: baseReport.summary.payback_years,
          score: baseReport.score,
          finalVerdict: baseReport.summary.finalVerdict,
          tankSize_L: input.tankSize_L,
        },

        aiGeneratedInsights: insights,
      };

      // Step 5: Update context state
      setReport(mergedReport);
      setRecommendations(mergedReport.aiGeneratedInsights.recommendations);

      // Step 6: Save to localStorage
      updateAnalysisReport(mergedReport, mergedReport.aiGeneratedInsights.recommendations);
      return true;
    } catch (err) {
      console.error("❌ Error generating report:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  /* Update input handler that syncs to state manager */
  const handleSetInput = (change: FeasibilityInput | ((previous: FeasibilityInput) => FeasibilityInput)) => {
    const newInput = typeof change === "function" ? change(input) : change;
    setInput(newInput);
    if (sessionId || getAnalysisState()) {
      const state = getAnalysisState();
      if (state) {
        state.input = newInput;
        saveAnalysisState(state);
      }
    }
  };

  /* ✅ Manually detect location - expose to UI components */
  const handleDetectLocation = () => detectLocationAndFetchData();

  /* ---------------------------------------------
     🧩 Context Value
  --------------------------------------------- */
  const value: FeasibilityValue = {
    input,
    setInput: handleSetInput,
    report,
    recommendations,
    loading,
    generateReport,
    sessionId,
    // 🌍 Location & Government Data
    userLocation,
    governmentData,
    locationLoading,
    detectLocation: handleDetectLocation,
  };

  return (
    <FeasibilityContext.Provider value={value}>
      {children}
    </FeasibilityContext.Provider>
  );
}

/* ---------------------------------------------
   🔌 Hook Export
--------------------------------------------- */
export function useFeasibility() {
  const value = useContext(FeasibilityContext);
  if (!value) throw new Error("useFeasibility must be used inside FeasibilityProvider");
  return value;
}
