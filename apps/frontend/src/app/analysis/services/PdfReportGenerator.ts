"use client";

/**
 * PDF Report Generator Service
 * Sends analysis data to backend for HTML rendering and PDF generation
 */

export interface ReportData {
  summary?: any;
  financials?: any;
  environmentalImpact?: any;
  aiGeneratedInsights?: any;
  reliability?: any;
  [key: string]: any;
}

/**
 * Generate and download a PDF report
 * @param data - The analysis/report data to include
 * @returns Promise<void>
 */
export async function generateReport(data: ReportData): Promise<void> {
  try {
    console.log("📤 Sending report to backend...", data);

    const response = await fetch(`/api/report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const htmlContent = await response.text();

    // Open in new tab
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.open();
      newWindow.document.write(htmlContent);
      newWindow.document.close();

      // Optional: Print dialog
      setTimeout(() => {
        newWindow.print();
      }, 500);
    } else {
      // Fallback: Direct download
      downloadAsHTML(htmlContent, "raincheck-report.html");
    }

    console.log("✅ Report generated successfully");
  } catch (error) {
    console.error("❌ Report generation failed:", error);
    alert(
      `Failed to generate report: ${error instanceof Error ? error.message : "Unknown error"}`
    );
    throw error;
  }
}

/**
 * Download HTML content as a file
 */
function downloadAsHTML(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
