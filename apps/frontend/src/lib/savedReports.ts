import type { FeasibilityReport } from "../app/analysis/lib/report.ts";

/** Finished analyses that a person chose to keep. They stay in this browser and are not sent anywhere. */
export interface SavedReport {
  id: string;
  name: string;
  savedAt: number;
  // the finished report from the analysis page
  report: FeasibilityReport;
}

type Store = Pick<Storage, "getItem" | "setItem">;

const KEY = "raincheck_saved_reports";
export const MAX_SAVED = 20;

/** Newest first. Anything unreadable is left out, so one bad entry cannot hide the others. */
export function listReports(store: Store): SavedReport[] {
  try {
    const saved = JSON.parse(store.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((one) => one?.id && one?.report?.summary) : [];
  } catch {
    return [];
  }
}

/** Keeps a report under a name. Saving the same report again replaces the earlier copy. */
export function saveReport(store: Store, report: FeasibilityReport, name: string, now = Date.now()): SavedReport[] {
  const others = listReports(store).filter((one) => one.id !== report.reportId);
  if (others.length >= MAX_SAVED) {
    throw new Error(`You can keep ${MAX_SAVED} reports. Delete one first.`);
  }
  const place = report.summary?.city || "My home";
  const saved = { id: report.reportId, name: name.trim().slice(0, 60) || place, savedAt: now, report };
  return write(store, [saved, ...others]);
}

export function deleteReport(store: Store, id: string): SavedReport[] {
  return write(store, listReports(store).filter((one) => one.id !== id));
}

function write(store: Store, reports: SavedReport[]) {
  try {
    store.setItem(KEY, JSON.stringify(reports));
  } catch {
    // the browser is full, or blocks storage
    throw new Error("This browser could not save the change. Download the report instead.");
  }
  return reports;
}
