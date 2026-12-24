import assert from "node:assert/strict";
import { test } from "node:test";
import { generateFeasibilityReport } from "./feasibility.ts";

const home = { roofArea_m2: 120, annualRainfall_mm: 850, tankSize_L: 8000, householdSize: 4, installationCost_INR: 36000 };
const run = (change = {}) => generateFeasibilityReport({ ...home, ...change });

test("every part of the score reacts to the home", () => {
  const usual = run();
  assert.ok(run({ annualRainfall_mm: 2200 }).score > usual.score, "more rain");
  assert.ok(run({ annualRainfall_mm: 200 }).score < usual.score, "less rain");
  assert.ok(run({ installationCost_INR: 200000 }).score < usual.score, "higher cost");
  const wet = { annualRainfall_mm: 2200 };
  assert.ok(run({ ...wet, tankSize_L: 1000 }).hydrology.rainUsed_percent < run({ ...wet, tankSize_L: 10000 }).hydrology.rainUsed_percent, "smaller tank");
});

test("a dry town is not called reliable", () => {
  assert.ok(run({ annualRainfall_mm: 200 }).reliability.reliability_percent < 5);
});

test("only water that is used counts as money saved", () => {
  const report = run({ annualRainfall_mm: 3000, tankSize_L: 1000 });
  assert.equal(report.financials.annualSavings_INR, Math.round(report.hydrology.usedWater_L * 0.02));
  assert.ok(report.hydrology.usedWater_L < report.hydrology.netAnnualHarvest_L);
});

test("stays between 0 and 100, even with extreme or empty figures", () => {
  for (const change of [{ annualRainfall_mm: 0 }, { roofArea_m2: 0 }, { tankSize_L: 0 }, { householdSize: 0 }, { installationCost_INR: 0 }, { annualRainfall_mm: 12000, roofArea_m2: 5000 }]) {
    const { score, summary } = run(change);
    assert.ok(score >= 0 && score <= 100 && Number.isInteger(score), `${JSON.stringify(change)} gave ${score}`);
    assert.ok(summary.coverage_percent <= 100);
  }
});

test("uses real daily rain when it is given", () => {
  const oneStorm = Array.from({ length: 365 }, (_, day) => (day === 180 ? 850 : 0));
  assert.ok(run({ dailyRain_mm: oneStorm }).hydrology.usedWater_L <= 8000);
});

test("a house worked out by hand", () => {
  // 100 m2 x 1,000 mm x 0.8 for concrete = 80,000 L, less 7% = 74,400 L
  const steady = Array.from({ length: 365 }, () => 1000 / 365);
  const house = run({ roofArea_m2: 100, annualRainfall_mm: 1000, householdSize: 2, tankSize_L: 5000, dailyRain_mm: steady });
  assert.equal(house.hydrology.annualHarvestable_L, 80000);
  assert.equal(house.hydrology.netAnnualHarvest_L, 74400);
  // 2 people x 135 L = 270 L a day, and only 204 L falls, so all of it is used the next day.
  // Only the rain of the last day, 204 L, is still in the tank.
  assert.equal(house.hydrology.usedWater_L, 74196);
  assert.equal(house.summary.coverage_percent, 75.3); // 74,196 of 98,550 L
  assert.equal(house.financials.annualSavings_INR, 1484); // at 2 paise a litre
  assert.equal(house.financials.paybackYears, 24.3); // 36,000 / 1,484
  assert.equal(house.environmentalImpact.co2Saved_kg_perYear, 61); // 74.196 kL x 0.82 kg
  assert.equal(house.reliability.reliability_percent, 0); // the rain is never enough for a whole day
});
