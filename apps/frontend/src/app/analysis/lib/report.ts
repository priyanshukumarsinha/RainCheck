import type { generateFeasibilityReport } from "./feasibility.ts";
import type { Insights } from "./insights.ts";

type Results = ReturnType<typeof generateFeasibilityReport>;

export interface FeasibilityInput {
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

/** A finished analysis, as shown on the page, saved in the browser and printed */
export interface FeasibilityReport {
  reportId: string;
  userDetails: { city: string; occupants: number; roofType: string; roofArea_m2: number };
  locationData: { city: string; averageAnnualRainfall_mm: number; rainfallSource: string | null };
  catchmentAnalysis: {
    effectiveCatchmentArea_m2: number;
    runoffCoefficient: number;
    annualHarvestableWater_kL: number;
    netAnnualHarvest_kL: number;
    tankSize_L: number;
  };
  hydrology: Results["hydrology"];
  waterDemand: { dailyConsumption_L: number; annualDemand_L: number; avgDailyUse_L: number };
  financials: Omit<Results["financials"], "costBenefitTrend">;
  environmentalImpact: Omit<Results["environmentalImpact"], "co2Saved_kg_perYear">;
  reliability: Results["reliability"];
  charts: Results["charts"];
  climateTrend: Results["climateTrend"];
  aiGeneratedInsights: Insights;
  summary: Omit<Results["summary"], "reliability_percent"> & {
    city: string;
    roofArea_m2: number;
    annualRainfall_mm: number;
    tankSize_L: number;
    score: number;
  };
}

/** A report read back from the browser. It may come from an older version, so any part can be missing. */
export type StoredReport = {
  [Part in keyof FeasibilityReport]?: FeasibilityReport[Part] extends string ? string : Partial<FeasibilityReport[Part]>;
};
