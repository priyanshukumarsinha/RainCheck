import assert from "node:assert/strict";
import { test } from "node:test";
import { generateFeasibilityReport } from "../../analysis/lib/feasibility.ts";
import { buildPlan, chooseTank, type Preferences } from "./buildPlan.ts";

const options = [2000, 4000, 6000, 8000, 10000].map((size, i) => ({ size, reliability: [60, 70, 76, 78, 80][i] }));
const usual: Preferences = { budget: "medium", goal: "partial", maintenance: "diy" };

test("a small budget accepts a smaller tank, and full use asks for the best one", () => {
  assert.equal(chooseTank(options, { ...usual, budget: "low" }).size, 6000);
  assert.equal(chooseTank(options, usual).size, 8000);
  assert.equal(chooseTank(options, { ...usual, goal: "full" }).size, 10000);
});

test("when size makes no difference, the smallest tank wins", () => {
  assert.equal(chooseTank(options.map((o) => ({ ...o, reliability: 90 })), { ...usual, goal: "full" }).size, 2000);
});

test("two different homes get two different plans", () => {
  const home = { roofArea_m2: 120, annualRainfall_mm: 850, tankSize_L: 8000, householdSize: 4, installationCost_INR: 36000 };
  const dry = buildPlan(generateFeasibilityReport(home).charts.tankReliability, 36000, usual);
  const wet = buildPlan(generateFeasibilityReport({ ...home, annualRainfall_mm: 3000, householdSize: 2 }).charts.tankReliability, 60000, usual);
  assert.notEqual(dry.tank.justification, wet.tank.justification);
  assert.equal(wet.cost.items.reduce((sum, item) => sum + item.amountINR, 0), 60000);
});
