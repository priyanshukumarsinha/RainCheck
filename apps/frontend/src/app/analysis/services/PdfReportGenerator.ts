"use client";

import { buildReportHtml } from "./reportHtml";

/** Opens the report in a new tab, ready to print or save as a PDF. Downloads it instead when pop-ups are blocked. */
export function openReport(report: any): void {
  const html = buildReportHtml(report);
  const tab = window.open("", "_blank");
  if (!tab) {
    download(html, "raincheck-report.html");
    return;
  }
  tab.document.open();
  tab.document.write(html);
  tab.document.close();
  setTimeout(() => tab.print(), 500);
}

function download(html: string, name: string): void {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
