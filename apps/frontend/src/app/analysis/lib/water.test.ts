import assert from "node:assert/strict";
import { test } from "node:test";
import { driestYear_percent, runTank, typicalYear } from "./water.ts";

test("no water appears or disappears", () => {
  const year = runTank(typicalYear(900), 100, 5000, 500);
  assert.ok(Math.abs(year.collected_L - 90000) < 1);
  // What is not used or lost is still in the tank on the last day
  const left = year.collected_L - year.used_L - year.overflow_L;
  assert.ok(left >= 0 && left <= 5000, `left ${left}`);
});

test("follows a small example worked out by hand", () => {
  // 1 mm = 10 L, tank 100 L, home uses 60 L a day
  const year = runTank([15, 0, 0, 4], 10, 100, 60);
  // Day 1: 150 arrives, 50 overflows. Day 2: uses 60. Day 3: uses the last 40. Day 4: 40 arrives, too late to use.
  assert.deepEqual(year, { collected_L: 190, used_L: 100, overflow_L: 50, daysCovered_percent: 25 });
});

test("a typical year adds up to the figure typed in", () => {
  const rain = typicalYear(850);
  assert.equal(rain.length, 365);
  assert.ok(Math.abs(rain.reduce((a, b) => a + b, 0) - 850) < 0.001);
});

test("averages several years", () => {
  const one = typicalYear(900);
  const ten = runTank(Array.from({ length: 10 }, () => one).flat(), 100, 5000, 500);
  assert.ok(Math.abs(ten.collected_L - 90000) < 1);
});

test("finds the driest year, and says nothing about a short record", () => {
  const years = [100, 100, 100, 100, 50].flatMap((total) => Array.from({ length: 365 }, () => total / 365));
  assert.equal(driestYear_percent(years), 56); // 50 out of an average of 90
  assert.equal(driestYear_percent(typicalYear(800)), null);
});
