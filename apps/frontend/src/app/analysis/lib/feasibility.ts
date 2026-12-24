// /lib/feasibility.ts
import { driestYear_percent, runTank, typicalMonths, typicalYear } from "./water.ts";

/**
 * Carbon cost of pumping 1,000 litres of supplied water in India:
 * 1.13 kWh (national average, IIHS 2025) x 0.727 kg of CO2 per kWh (CEA, 2023-24).
 */
const CO2_KG_PER_KL = 1.13 * 0.727;
/**
 * Share of rain that runs off each kind of roof. Concrete, metal and asbestos are from the
 * National Water Mission's guidelines on rainwater harvesting. Tile and other roofs are our assumption.
 */
const RUNOFF: Record<string, number> = {
  Concrete: 0.8,
  "Metal Sheet": 0.85,
  Asbestos: 0.85,
  Tile: 0.75,
  Other: 0.75,
};
export const runoffOf = (roofType: string) => RUNOFF[roofType] ?? RUNOFF.Other;
const TANKER_L = 5000;
const TANK_SIZES_L = [2000, 4000, 6000, 8000, 10000];

/**
 * Works out how much of a home's water its roof can supply, what that saves, and a score out of 100.
 */
export function generateFeasibilityReport(input: {
  roofArea_m2: number;
  annualRainfall_mm: number;
  tankSize_L: number;
  householdSize: number;
  installationCost_INR: number;
  avgDailyUse_L?: number;
  waterCost_INR_L?: number;
  roofType?: string;
  /** Real daily rain over several years, when it is known */
  dailyRain_mm?: number[];
  /** Real average rain for each month, January first, when it is known */
  monthlyRain_mm?: number[];
}) {
  const {
    roofArea_m2,
    annualRainfall_mm,
    tankSize_L,
    householdSize,
    installationCost_INR,
    avgDailyUse_L = 135,
    waterCost_INR_L = 0.02,
    roofType = "Concrete",
    dailyRain_mm,
    monthlyRain_mm = typicalMonths(annualRainfall_mm),
  } = input;

  /* -----------------------------------
     🧮 Roof runoff efficiency
  ----------------------------------- */
  const runoffCoefficient = runoffOf(roofType);

  /* -----------------------------------
     🌧️ Hydrology model
  ----------------------------------- */
  const firstFlushLossPercent = 0.05;
  const evaporationLossPercent = 0.02;

  const annualHarvestable_L = roofArea_m2 * annualRainfall_mm * runoffCoefficient;
  const netAnnualHarvest_L = Math.max(
    0,
    annualHarvestable_L * (1 - firstFlushLossPercent - evaporationLossPercent)
  );

  const dailyUse_L = householdSize * avgDailyUse_L;
  const annualDemand_L = dailyUse_L * 365;

  /* -----------------------------------
     🛢️ Tank, followed day by day
  ----------------------------------- */
  const rain_mm = dailyRain_mm?.length ? dailyRain_mm : typicalYear(annualRainfall_mm);
  const litresPerMm = roofArea_m2 * runoffCoefficient * (1 - firstFlushLossPercent - evaporationLossPercent);
  const tank = runTank(rain_mm, litresPerMm, tankSize_L, dailyUse_L);

  const coverage_percent = annualDemand_L > 0 ? Math.min(100, (tank.used_L / annualDemand_L) * 100) : 0;
  const rainUsed_percent = tank.collected_L > 0 ? (tank.used_L / tank.collected_L) * 100 : 0;

  /* -----------------------------------
     💰 Financial Model
  ----------------------------------- */
  const annualSavings_INR = Math.round(tank.used_L * waterCost_INR_L);
  const paybackYears =
    annualSavings_INR > 0 ? Number((installationCost_INR / annualSavings_INR).toFixed(1)) : null;
  const roi_percent =
    installationCost_INR > 0
      ? Number(((annualSavings_INR / installationCost_INR) * 100).toFixed(1))
      : 0;
  const netSavings10yr = Math.round(annualSavings_INR * 10 - installationCost_INR);

  // 5-year trend (savings grow 3% per year)
  const costBenefitTrend = Array.from({ length: 5 }, (_, i) => {
    const year = i + 1;
    return {
      year,
      cost_INR: installationCost_INR,
      savings_INR: Math.round(annualSavings_INR * Math.pow(1.03, i)),
    };
  });

  /* -----------------------------------
     🌱 Environmental Impact
  ----------------------------------- */
  const co2Saved_kg_perYear = Number(((tank.used_L / 1000) * CO2_KG_PER_KL).toFixed(1));
  const co2Saved_tons_perYear = Number((co2Saved_kg_perYear / 1000).toFixed(3));
  const tankerTripsAvoided = Math.round(tank.used_L / TANKER_L);

  /* -----------------------------------
     📊 Reliability: days the tank alone was enough
  ----------------------------------- */
  const reliability_percent = Math.round(tank.daysCovered_percent);
  const tankReliability = TANK_SIZES_L.map((size) => ({
    size,
    reliability: Math.round(runTank(rain_mm, litresPerMm, size, dailyUse_L).daysCovered_percent),
  }));

  /* -----------------------------------
     📈 Monthly Rainfall & Harvest Chart
  ----------------------------------- */
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const monthlyRainfallTrend = months.map((m, i) => ({
    month: m,
    rainfall_mm: Math.round(monthlyRain_mm[i]),
    harvested_L: Math.round(monthlyRain_mm[i] * roofArea_m2 * runoffCoefficient),
    netHarvest_L: Math.round(monthlyRain_mm[i] * litresPerMm),
  }));

  /* -----------------------------------
     🧮 Feasibility Score (0–100)
  ----------------------------------- */
  const coverageScore = (coverage_percent / 100) * 30;
  const paybackScore = paybackYears ? Math.min(25, (10 / paybackYears) * 25) : 0;
  const reliabilityScore = (reliability_percent / 100) * 25;
  const rainUsedScore = Math.min(20, (rainUsed_percent / 100) * 20);

  const finalScore = Math.round(coverageScore + paybackScore + reliabilityScore + rainUsedScore);
  const category =
    finalScore >= 75 ? "Feasible" : finalScore >= 50 ? "Marginal" : "Not Feasible";

  /* -----------------------------------
     📋 Summary Snapshot
  ----------------------------------- */
  const summary = {
    annualHarvest_kL: Number((netAnnualHarvest_L / 1000).toFixed(2)),
    annualDemand_kL: Number((annualDemand_L / 1000).toFixed(2)),
    coverage_percent: Number(coverage_percent.toFixed(1)),
    roi_percent,
    reliability_percent,
    payback_years: paybackYears,
    finalVerdict: category,
  };

  /* -----------------------------------
     ✅ Return full structured report
  ----------------------------------- */
  return {
    score: finalScore,
    category,
    hydrology: {
      roofArea_m2,
      runoffCoefficient,
      annualHarvestable_L: Math.round(annualHarvestable_L),
      netAnnualHarvest_L: Math.round(netAnnualHarvest_L),
      usedWater_L: Math.round(tank.used_L),
      overflowLoss_L: Math.round(tank.overflow_L),
      firstFlushLossPercent,
      evaporationLossPercent,
      rainUsed_percent: Number(rainUsed_percent.toFixed(1)),
    },
    financials: {
      installationCost_INR,
      annualSavings_INR,
      paybackYears,
      roi_percent,
      netSavings10yr,
      costBenefitTrend,
    },
    environmentalImpact: {
      co2Saved_kg_perYear,
      co2Saved_tons_perYear,
      tankerTripsAvoided,
    },
    reliability: {
      reliability_percent,
    },
    climateTrend: {
      baseRainfall_mm: annualRainfall_mm,
      driestYear_percent: dailyRain_mm?.length ? driestYear_percent(dailyRain_mm) : null,
    },
    charts: {
      monthlyRainfallTrend,
      costBenefitTrend,
      tankReliability,
    },
    summary,
    recommendations: [],
  };
}
