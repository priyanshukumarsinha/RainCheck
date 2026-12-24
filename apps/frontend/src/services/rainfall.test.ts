import assert from "node:assert/strict";
import { test } from "node:test";
import { averageRainfall, fetchRainfall } from "./rainfall.ts";

const days = (from: number, to: number, rain: (day: string) => number | null) => {
  const time: string[] = [];
  for (let d = Date.UTC(from, 0, 1); d <= Date.UTC(to, 11, 31); d += 86400000) time.push(new Date(d).toISOString().slice(0, 10));
  return { time, precipitation_sum: time.map(rain) };
};
const july = (day: string) => (day.slice(5, 7) === "07" ? 10 : 0);
const answer = (body: unknown, ok = true) => (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

test("averages over years, by month", () => {
  const result = averageRainfall(days(2016, 2025, july))!;
  assert.equal(result.annualRainfall_mm, 310);
  assert.deepEqual(result.monthlyData[6], { month: "July", rainfall_mm: 310 });
  assert.equal(result.monthlyData[0].rainfall_mm, 0);
});

test("refuses a record with too many gaps", () => {
  assert.equal(averageRainfall(days(2024, 2025, (d) => (d.endsWith("1") ? null : 1)))?.annualRainfall_mm ?? null, null);
  assert.equal(averageRainfall({ time: [], precipitation_sum: [] }), null);
});

test("asks for ten full years at the exact place", async () => {
  let asked = "";
  const open = (async (url: string) => { asked = url; return { ok: true, json: async () => ({ daily: days(2016, 2025, july) }) }; }) as unknown as typeof fetch;
  const result = await fetchRainfall(25.6, 85.1, open, new Date("2026-12-24"));
  const query = new URL(asked).searchParams;
  assert.deepEqual([query.get("latitude"), query.get("start_date"), query.get("end_date")], ["25.6", "2016-01-01", "2025-12-31"]);
  assert.match(result!.source, /2016 to 2025/);
});

test("gives nothing, never another city's rain, when the lookup fails", async () => {
  assert.equal(await fetchRainfall(1, 1, answer({}, false)), null);
  assert.equal(await fetchRainfall(1, 1, answer({ error: true })), null);
  assert.equal(await fetchRainfall(1, 1, (async () => { throw new Error("offline"); }) as unknown as typeof fetch), null);
});
