"use client";

import { createContext, useContext, useState, useMemo, useEffect } from "react";
import { generateFeasibilityReport } from "../lib/feasibility";
import { generateRecommendationsWithGemini } from "../lib/recommendations";
import { generateDecisionWithGemini } from "../lib/generateDecisionWithGemini";
import {
  getAnalysisState,
  saveAnalysisState,
  createAnalysisSession,
  updateAnalysisReport,
  AnalysisState,
} from "src/lib/analysisStateManager";
import { governmentDataService } from "src/services/GovernmentDataService";
import robustMock from "../mock/rwh_report.json";

/* ---------------------------------------------
   🎯 INPUT SCHEMA
--------------------------------------------- */
interface FeasibilityInput {
  roofArea_m2: number;
  annualRainfall_mm: number;
  tankSize_L: number;
  householdSize: number;
  avgDailyUse_L: number;
  roofType: string;
  installationCost_INR: number;
  waterCost_INR_L: number;
  city: string;
}

/* ---------------------------------------------
   📊 REPORT SCHEMA (Partial)
--------------------------------------------- */
interface FeasibilityReport {
  reportId: string;
  userDetails: Record<string, any>;
  locationData: Record<string, any>;
  catchmentAnalysis: Record<string, any>;
  waterDemand: Record<string, any>;
  financials: Record<string, any>;
  environmentalImpact: Record<string, any>;
  reliability: Record<string, any>;
  charts: Record<string, any>;
  climateTrend: Record<string, any>;
  aiGeneratedInsights: Record<string, any>;
  summary: Record<string, any>;
}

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
const FeasibilityContext = createContext<any>(null);

export function FeasibilityProvider({ children }: { children: React.ReactNode }) {
  const [input, setInput] = useState<FeasibilityInput>(defaultInput);
  const [report, setReport] = useState<FeasibilityReport | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [userLocation, setUserLocation] = useState<{ city: string; state: string } | null>(null);
  const [governmentData, setGovernmentData] = useState<any>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  // ✅ Initialize from localStorage on mount and detect location
  useEffect(() => {
    const savedState = getAnalysisState();
    if (savedState) {
      setInput(savedState.input);
      setReport(savedState.report as any);
      setRecommendations(savedState.recommendations);
      setSessionId(savedState.id);
    }

    // 🌍 Auto-detect user location on mount (silent, non-blocking)
    detectLocationAndFetchData();
  }, []);

  // ✅ Detect location and fetch government data
  const detectLocationAndFetchData = async () => {
    try {
      setLocationLoading(true);
      const location = await governmentDataService.getUserLocation();
      const govData = await governmentDataService.getCompleteGovernmentData(location);
      setGovernmentData(govData);

      if (govData?.location?.city && govData?.location?.state) {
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
    } catch (err) {
      console.warn("⚠️ Location detection failed, using defaults:", err);
      // Falls back to default (Noida)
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

      // Step 2: Generate base feasibility model (hydrology + finance)
      const baseReport = generateFeasibilityReport(input);

      // Step 3: AI analysis (verdict + recommendations)
      const [aiVerdict, aiRecs] = await Promise.all([
        generateDecisionWithGemini(baseReport),
        generateRecommendationsWithGemini(baseReport),
      ]);

      // Step 4: Merge everything into a clean, standardized object
      const mergedReport: FeasibilityReport = {
        ...robustMock,
        reportId: `RWH-${new Date().getFullYear()}-${input.city.toUpperCase()}-${Math.floor(
          Math.random() * 1000
        )}`,

        userDetails: {
          city: input.city,
          occupants: input.householdSize,
          roofType: input.roofType,
          roofArea_m2: input.roofArea_m2,
        },

        locationData: {
          city: input.city,
          averageAnnualRainfall_mm: input.annualRainfall_mm,
        },

        catchmentAnalysis: {
          effectiveCatchmentArea_m2: input.roofArea_m2,
          runoffCoefficient: baseReport.hydrology.runoffCoefficient,
          annualHarvestableWater_kL: baseReport.hydrology.annualHarvestable_L / 1000,
          netAnnualHarvest_kL: baseReport.hydrology.netAnnualHarvest_L / 1000,
          recommendedTankSize_L: input.tankSize_L,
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
          subsidyEligible: baseReport.financials.subsidyEligible,
        },

        environmentalImpact: {
          groundwaterRecharge_L: baseReport.environmentalImpact.groundwaterRecharge_L,
          co2Saved_tons_perYear: baseReport.environmentalImpact.co2Saved_tons_perYear,
          tankerTripsAvoided: baseReport.environmentalImpact.tankerTripsAvoided,
        },

        reliability: baseReport.reliability,

        climateTrend: baseReport.climateTrend,

        charts: {
          monthlyRainfallTrend: baseReport.charts.monthlyRainfallTrend,
          costBenefitTrend: baseReport.charts.costBenefitTrend,
        },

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

        aiGeneratedInsights: {
          verdict: aiVerdict?.verdict ?? "Feasibility Unknown",
          message: aiVerdict?.message ?? "AI analysis unavailable.",
          recommendations: aiRecs ?? [],
        },
      };

      // Step 5: Update context state
      setReport(mergedReport);
      setRecommendations(mergedReport.aiGeneratedInsights.recommendations);

      // Step 6: Save to localStorage
      updateAnalysisReport(mergedReport, mergedReport.aiGeneratedInsights.recommendations);

      // Step 7: Store in window for planning access
      if (typeof window !== "undefined") {
        (window as any).__RAINCHECK_MOCK_ANALYSIS__ = {
          roofArea: input.roofArea_m2,
          annualRainfall: input.annualRainfall_mm,
          annualHarvest: baseReport.summary.annualHarvest_kL * 1000,
          tankSize: input.tankSize_L,
          feasibility: mergedReport.summary.finalVerdict,
          economicAnalysis: {
            installationCost: input.installationCost_INR,
            paybackPeriod: mergedReport.financials.paybackYears,
            roi: mergedReport.financials.roi_percent,
            netSavings10yr: mergedReport.financials.netSavings10yr,
            subsidyEligible: mergedReport.financials.subsidyEligible,
          },
          environmentalImpact: {
            groundwaterRecharge: mergedReport.environmentalImpact.groundwaterRecharge_L,
            co2SavedTons: mergedReport.environmentalImpact.co2Saved_tons_perYear,
          },
          climateTrend: {
            climateResilience: "Good",
          },
        };
      }
    } catch (err) {
      console.error("❌ Error generating report:", err);
    } finally {
      setLoading(false);
    }
  };

  /* Update input handler that syncs to state manager */
  const handleSetInput = (newInput: FeasibilityInput) => {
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
  const handleDetectLocation = async () => {
    await detectLocationAndFetchData();
  };

  /* ✅ Get rainfall data for city - fetch from government service */
  const getRainfallForCity = (city: string) => {
    if (governmentData?.rainfall?.[city]) {
      return governmentData.rainfall[city];
    }
    // Fallback to input if government data unavailable
    return input.annualRainfall_mm;
  };

  /* ✅ Get subsidy schemes for state */
  const getSubsidiesForState = (state: string) => {
    return governmentData?.subsidies?.[state] || [];
  };

  /* ---------------------------------------------
     🧩 Context Value
  --------------------------------------------- */
  const value = useMemo(
    () => ({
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
      getRainfallForCity,
      getSubsidiesForState,
    }),
    [input, report, recommendations, loading, sessionId, userLocation, governmentData, locationLoading]
  );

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
  return useContext(FeasibilityContext);
}
