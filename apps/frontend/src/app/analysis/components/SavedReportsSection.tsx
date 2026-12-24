"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Bookmark, FileText, Trash2 } from "lucide-react";
import { openPage } from "src/lib/printPage";
import { deleteReport, listReports, saveReport, SavedReport } from "src/lib/savedReports";
import { useMounted } from "src/lib/useMounted";
import { useFeasibility } from "../context/FeasibilityContext";
import { buildReportHtml } from "../services/reportHtml";

/** Keeps finished reports in this browser and shows them side by side */
export default function SavedReportsSection() {
  const { report, loading } = useFeasibility();
  // read after the first render, because the server has no browser storage
  const mounted = useMounted();
  const stored = useMemo(() => (mounted ? readStored() : []), [mounted]);
  const [changed, setSaved] = useState<SavedReport[] | null>(null);
  const saved = changed ?? stored;
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const isSaved = saved.some((one) => one.id === report?.reportId);

  const change = (action: () => void) => {
    setError("");
    try {
      action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  };

  const canSave = report && !loading;
  if (!canSave && saved.length === 0) return null;

  return (
    <section id="saved" aria-label="Saved reports" className="rounded-2xl border border-amber-400/10 bg-[#161616]/80 p-5 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold text-amber-300">Saved reports</h2>
        <p className="mt-1 text-sm text-gray-400">
          Try another tank or budget, save each result and compare them. They stay in this browser only.
        </p>
      </div>

      {canSave && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            change(() => {
              setSaved(saveReport(localStorage, report, name));
              setName("");
            });
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            aria-label="Name for this report"
            placeholder={isSaved ? "New name for this report" : "Name, such as 8,000 litre tank"}
            className="flex-1 rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-2 text-sm text-gray-100 outline-none focus:border-amber-400/50"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-amber-300"
          >
            <Bookmark className="h-4 w-4" />
            {isSaved ? "Rename this report" : "Save this report"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-2 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </p>
      )}

      {saved.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((one) => (
            <li key={one.id} className="flex flex-col rounded-xl border border-white/10 bg-[#0f0f0f] p-4">
              <h3 className="break-words font-semibold text-gray-100">{one.name}</h3>
              <p className="text-xs text-gray-500">
                {one.report.summary.city} · {new Date(one.savedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
              </p>
              <dl className="my-4 space-y-1 text-sm">
                <Row label="Score" value={one.report.summary.score} after="/100" />
                <Row label="Tank" value={one.report.summary.tankSize_L} after=" L" />
                <Row label="Need covered" value={one.report.summary.coverage_percent} after="%" />
                <Row label="Payback" value={one.report.summary.payback_years} after=" years" />
              </dl>
              <div className="mt-auto flex justify-between text-sm">
                <button
                  type="button"
                  onClick={() => change(() => openPage(buildReportHtml(one.report, new Date(one.savedAt)), "raincheck-report.html"))}
                  className="flex items-center gap-2 text-amber-300 hover:text-amber-200"
                >
                  <FileText className="h-4 w-4" />
                  Open
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${one.name}`}
                  onClick={() => change(() => setSaved(deleteReport(localStorage, one.id)))}
                  className="flex items-center gap-2 text-gray-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function readStored() {
  try {
    return listReports(localStorage);
  } catch {
    // storage is blocked, so there is nothing to show
    return [];
  }
}

function Row({ label, value, after }: { label: string; value: unknown; after: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-gray-400">{label}</dt>
      <dd className="font-medium text-gray-100">
        {typeof value === "number" ? `${value.toLocaleString("en-IN")}${after}` : "Not known"}
      </dd>
    </div>
  );
}
