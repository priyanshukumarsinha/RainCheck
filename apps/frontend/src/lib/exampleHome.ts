import { generateFeasibilityReport } from "../app/analysis/lib/feasibility.ts";

/** The example on the landing page. Every figure there is worked out by the same calculator as a real analysis. */
export const EXAMPLE_HOME = {
  roofArea_m2: 120,
  annualRainfall_mm: 970,
  tankSize_L: 8000,
  householdSize: 4,
  avgDailyUse_L: 135,
  waterCost_INR_L: 0.02,
  installationCost_INR: 36000,
  roofType: "Concrete",
};

export const EXAMPLE_TEXT = "a home of four with a 120 m² concrete roof, an 8,000 L tank and 970 mm of rain a year";

export const exampleReport = (rainfall_mm = EXAMPLE_HOME.annualRainfall_mm) =>
  generateFeasibilityReport({ ...EXAMPLE_HOME, annualRainfall_mm: rainfall_mm });
