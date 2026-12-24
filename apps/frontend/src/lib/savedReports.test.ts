import assert from "node:assert/strict";
import { test } from "node:test";
import { deleteReport, listReports, MAX_SAVED, saveReport } from "./savedReports.ts";

const memory = (first: string | null = null) => {
  let value = first;
  return { getItem: () => value, setItem: (_: string, next: string) => void (value = next) };
};
const report = (id: string, city = "Patna") => ({ reportId: id, summary: { city, score: 61 } });

test("keeps reports, newest first, and deletes only the chosen one", () => {
  const store = memory();
  saveReport(store, report("a"), "8,000 litre tank", 1);
  saveReport(store, report("b"), "  ", 2);
  assert.deepEqual(listReports(store).map((one) => one.name), ["Patna", "8,000 litre tank"]);
  deleteReport(store, "b");
  assert.deepEqual(listReports(store).map((one) => one.id), ["a"]);
});

test("saving the same report again replaces it, even when the list is full", () => {
  const store = memory();
  for (let i = 0; i < MAX_SAVED; i++) saveReport(store, report(String(i)), "");
  assert.throws(() => saveReport(store, report("one more"), ""), /Delete one first/);
  saveReport(store, report("3"), "Renamed");
  assert.equal(listReports(store).length, MAX_SAVED);
  assert.equal(listReports(store)[0].name, "Renamed");
});

test("survives damaged storage", () => {
  assert.deepEqual(listReports(memory("{not json")), []);
  assert.deepEqual(listReports(memory('{"a":1}')), []);
  const store = memory(JSON.stringify([null, { id: "x" }, { id: "ok", name: "Fine", report: report("ok") }]));
  assert.deepEqual(listReports(store).map((one) => one.id), ["ok"]);
});

test("says so when the browser is full, and does not pretend it saved", () => {
  const full = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } };
  assert.throws(() => saveReport(full, report("a"), ""), /could not save/);
});
