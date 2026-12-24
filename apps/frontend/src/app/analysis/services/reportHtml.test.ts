import assert from "node:assert/strict";
import { test } from "node:test";
import { generateFeasibilityReport } from "../lib/feasibility.ts";
import { buildReportHtml } from "./reportHtml.ts";

const base = generateFeasibilityReport({ roofArea_m2: 120, annualRainfall_mm: 850, tankSize_L: 8000, householdSize: 4, installationCost_INR: 36000 });
const report = {
  ...base,
  summary: { ...base.summary, city: "Patna", score: base.score, roofArea_m2: 120, annualRainfall_mm: 850, tankSize_L: 8000 },
  aiGeneratedInsights: { verdict: "Moderately Feasible", message: "Rain helps.", recommendations: ["Clean the gutters."] },
};

test("shows the real results", () => {
  const html = buildReportHtml(report);
  for (const part of ["Patna", `${base.score} out of 100`, "₹36,000", "850", "8,000", "Clean the gutters."]) assert.ok(html.includes(part), part);
  assert.doesNotMatch(html, /undefined|NaN|\[object/);
  assert.equal(html.match(/Not known/g), null);
});

test("treats names and advice as text, never as code", () => {
  const html = buildReportHtml({
    ...report,
    summary: { ...report.summary, city: "<script>alert(1)</script>" },
    aiGeneratedInsights: { verdict: "x", message: "<img src=x onerror=alert(1)>", recommendations: ["</li><script>x</script>"] },
  });
  assert.doesNotMatch(html, /<script|<img/);
});

test("does not break on an empty analysis", () => {
  assert.match(buildReportHtml({}), /Not known/);
});
