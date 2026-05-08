"use client";

/**
 * Professional PDF Report Generator
 * Generates print-ready, data-rich reports with proper styling
 */

export interface ProfessionalReportData {
  projectName: string;
  location: {
    city: string;
    state: string;
    district: string;
    latitude: number;
    longitude: number;
  };
  projectDetails: {
    roofArea_m2: number;
    roofType: string;
    tankSize_L: number;
    householdSize: number;
    avgDailyUse_L: number;
  };
  climateData: {
    annualRainfall_mm: number;
    monthlyRainfall: { month: string; mm: number }[];
  };
  analysis: {
    annualHarvestable_kL: number;
    netAnnualHarvest_kL: number;
    coverage_percent: number;
    feasibilityScore: number;
    verdict: string;
  };
  financial: {
    installationCost_INR: number;
    annualSavings_INR: number;
    paybackYears: number;
    roi_percent: number;
    netSavings10yr_INR: number;
    subsidyEligible: boolean;
    subsidyAmount_INR?: number;
    netCost_INR?: number;
  };
  environmental: {
    groundwaterRecharge_kL: number;
    co2Savings_tonsPerYear: number;
    waterIndependenceDays: number;
  };
  subsidies: Array<{
    name: string;
    amount: number;
    eligibility: string;
  }>;
  recommendations: string[];
  generatedAt: string;
}

export async function generateProfessionalPDF(data: ProfessionalReportData): Promise<void> {
  const html = buildProfessionalHTML(data);

  const newWindow = window.open("", "_blank");
  if (newWindow) {
    newWindow.document.open();
    newWindow.document.write(html);
    newWindow.document.close();

    setTimeout(() => {
      newWindow.print();
    }, 500);
  } else {
    downloadAsHTML(html, `raincheck-report-${data.location.city}-${Date.now()}.html`);
  }
}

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

function buildProfessionalHTML(data: ProfessionalReportData): string {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(val);

  const formatNumber = (val: number) =>
    new Intl.NumberFormat("en-IN").format(Math.round(val));

  const getColorClass = (score: number) => {
    if (score >= 75) return "excellent";
    if (score >= 50) return "good";
    if (score >= 25) return "average";
    return "poor";
  };

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RainCheck Feasibility Report</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #ffffff;
            color: #1a1a1a;
            line-height: 1.6;
            padding: 40px;
        }
        
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            color: #333;
        }
        
        /* Header */
        .report-header {
            text-align: center;
            border-bottom: 3px solid #0ea5e9;
            padding-bottom: 30px;
            margin-bottom: 40px;
        }
        
        .report-header h1 {
            font-size: 32px;
            font-weight: 700;
            color: #0c4a6e;
            margin-bottom: 10px;
        }
        
        .project-title {
            font-size: 20px;
            color: #475569;
            margin-bottom: 15px;
        }
        
        .report-meta {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 20px;
            background: #f0f9ff;
            padding: 15px;
            border-radius: 8px;
            margin-top: 15px;
            font-size: 14px;
        }
        
        .meta-item strong {
            color: #0c4a6e;
            display: block;
            margin-bottom: 3px;
        }
        
        .meta-item {
            color: #475569;
        }
        
        /* Sections */
        .section {
            margin-bottom: 40px;
            page-break-inside: avoid;
        }
        
        .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #0c4a6e;
            border-bottom: 2px solid #0ea5e9;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        
        /* Score Box */
        .score-box {
            background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .score-value {
            font-size: 56px;
            font-weight: 700;
            display: block;
        }
        
        .score-label {
            font-size: 16px;
            opacity: 0.95;
            margin-top: 10px;
        }
        
        .verdict {
            font-size: 18px;
            font-weight: 600;
            color: #0c4a6e;
            margin-top: 15px;
        }
        
        /* Grid Layout */
        .grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .grid-3 {
            grid-template-columns: repeat(3, 1fr);
        }
        
        /* Cards */
        .card {
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 20px;
            page-break-inside: avoid;
        }
        
        .card-label {
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            color: #64748b;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }
        
        .card-value {
            font-size: 24px;
            font-weight: 700;
            color: #0c4a6e;
            word-break: break-word;
        }
        
        .card-unit {
            font-size: 12px;
            color: #94a3b8;
            margin-top: 5px;
        }
        
        /* Highlight Box */
        .highlight {
            background: #eff6ff;
            border-left: 4px solid #0ea5e9;
            padding: 20px;
            border-radius: 4px;
            margin: 20px 0;
        }
        
        .highlight strong {
            color: #0c4a6e;
        }
        
        /* Table */
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: white;
        }
        
        thead {
            background: #0ea5e9;
            color: white;
        }
        
        th {
            padding: 12px;
            text-align: left;
            font-weight: 600;
            font-size: 13px;
        }
        
        td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
        }
        
        tbody tr:nth-child(even) {
            background: #f8fafc;
        }
        
        tbody tr:hover {
            background: #f1f5f9;
        }
        
        /* Status Badge */
        .badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }
        
        .badge.excellent {
            background: #d1fae5;
            color: #065f46;
        }
        
        .badge.good {
            background: #dbeafe;
            color: #1e40af;
        }
        
        .badge.average {
            background: #fed7aa;
            color: #92400e;
        }
        
        .badge.poor {
            background: #fee2e2;
            color: #991b1b;
        }
        
        /* List */
        .list {
            list-style: none;
            padding-left: 0;
        }
        
        .list li {
            padding: 10px 0;
            padding-left: 25px;
            position: relative;
            color: #475569;
        }
        
        .list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #10b981;
            font-weight: bold;
        }
        
        /* Chart Placeholder */
        .chart-placeholder {
            background: #f0f9ff;
            border: 1px dashed #0ea5e9;
            border-radius: 8px;
            padding: 40px;
            text-align: center;
            color: #64748b;
            margin: 20px 0;
        }
        
        /* Financial Summary */
        .financial-summary {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            background: #ecf0f1;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        
        .financial-item {
            border-right: 1px solid #bdc3c7;
            padding-right: 15px;
        }
        
        .financial-item:nth-child(even) {
            border-right: none;
        }
        
        .financial-label {
            font-size: 12px;
            color: #7f8c8d;
            text-transform: uppercase;
            font-weight: 600;
        }
        
        .financial-value {
            font-size: 20px;
            color: #2c3e50;
            font-weight: 700;
            margin-top: 5px;
        }
        
        /* Footer */
        .report-footer {
            border-top: 2px solid #e2e8f0;
            margin-top: 40px;
            padding-top: 20px;
            text-align: center;
            color: #64748b;
            font-size: 12px;
        }
        
        .footer-text {
            margin-bottom: 10px;
        }
        
        /* Print Styles */
        @media print {
            body {
                padding: 0;
                background: white;
            }
            
            .container {
                max-width: 100%;
            }
            
            .page-break {
                page-break-after: always;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="report-header">
            <h1>☔ RainCheck Feasibility Report</h1>
            <div class="project-title">${data.projectName}</div>
            <div class="report-meta">
                <div class="meta-item">
                    <strong>Location</strong>
                    ${data.location.city}, ${data.location.state}
                </div>
                <div class="meta-item">
                    <strong>Report Date</strong>
                    ${new Date(data.generatedAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                </div>
                <div class="meta-item">
                    <strong>Coordinates</strong>
                    ${data.location.latitude.toFixed(4)}°N, ${data.location.longitude.toFixed(4)}°E
                </div>
            </div>
        </div>
        
        <!-- Executive Summary -->
        <div class="section page-break">
            <h2 class="section-title">Executive Summary</h2>
            <div class="score-box">
                <span class="score-value">${data.analysis.feasibilityScore}</span>
                <span class="score-label">Feasibility Score</span>
                <div class="verdict">${data.analysis.verdict}</div>
            </div>
            <div class="highlight">
                <strong>Project Overview:</strong> This report provides a detailed feasibility analysis for implementing a rainwater harvesting system based on your location, climate data, and household requirements. The analysis is data-driven and uses government climate data and subsidy information specific to ${data.location.state}.
            </div>
        </div>
        
        <!-- Project Details -->
        <div class="section">
            <h2 class="section-title">Project Details</h2>
            <div class="grid">
                <div class="card">
                    <div class="card-label">Roof Area</div>
                    <div class="card-value">${formatNumber(data.projectDetails.roofArea_m2)}</div>
                    <div class="card-unit">m²</div>
                </div>
                <div class="card">
                    <div class="card-label">Roof Type</div>
                    <div class="card-value">${data.projectDetails.roofType}</div>
                </div>
                <div class="card">
                    <div class="card-label">Tank Size</div>
                    <div class="card-value">${formatNumber(data.projectDetails.tankSize_L)}</div>
                    <div class="card-unit">Liters</div>
                </div>
                <div class="card">
                    <div class="card-label">Household Size</div>
                    <div class="card-value">${data.projectDetails.householdSize}</div>
                    <div class="card-unit">People</div>
                </div>
                <div class="card">
                    <div class="card-label">Daily Water Use</div>
                    <div class="card-value">${formatNumber(data.projectDetails.avgDailyUse_L)}</div>
                    <div class="card-unit">Liters/person</div>
                </div>
                <div class="card">
                    <div class="card-label">Total Daily Demand</div>
                    <div class="card-value">${formatNumber(data.projectDetails.householdSize * data.projectDetails.avgDailyUse_L)}</div>
                    <div class="card-unit">Liters</div>
                </div>
            </div>
        </div>
        
        <!-- Climate Data -->
        <div class="section page-break">
            <h2 class="section-title">Climate Data for ${data.location.city}</h2>
            <div class="grid">
                <div class="card">
                    <div class="card-label">Annual Rainfall</div>
                    <div class="card-value">${formatNumber(data.climateData.annualRainfall_mm)}</div>
                    <div class="card-unit">mm</div>
                </div>
                <div class="card">
                    <div class="card-label">Data Source</div>
                    <div class="card-value" style="font-size: 13px;">IMD</div>
                    <div class="card-unit">India Meteorological Department</div>
                </div>
            </div>
            <div class="chart-placeholder">
                <strong>Monthly Rainfall Distribution</strong><br>
                <small>Mon: ${data.climateData.monthlyRainfall.map(m => m.mm).join(", ")} mm</small>
            </div>
        </div>
        
        <!-- Analysis Results -->
        <div class="section">
            <h2 class="section-title">Rainwater Harvesting Analysis</h2>
            <div class="grid grid-3">
                <div class="card">
                    <div class="card-label">Harvestable Water</div>
                    <div class="card-value">${formatNumber(data.analysis.annualHarvestable_kL)}</div>
                    <div class="card-unit">kL/year</div>
                </div>
                <div class="card">
                    <div class="card-label">Net Annual Harvest</div>
                    <div class="card-value">${formatNumber(data.analysis.netAnnualHarvest_kL)}</div>
                    <div class="card-unit">kL/year</div>
                </div>
                <div class="card">
                    <div class="card-label">Water Coverage</div>
                    <div class="card-value">${data.analysis.coverage_percent.toFixed(1)}</div>
                    <div class="card-unit">%</div>
                </div>
            </div>
        </div>
        
        <!-- Financial Analysis -->
        <div class="section">
            <h2 class="section-title">Financial Analysis</h2>
            <div class="financial-summary">
                <div class="financial-item">
                    <div class="financial-label">Installation Cost</div>
                    <div class="financial-value">${formatCurrency(data.financial.installationCost_INR)}</div>
                </div>
                <div class="financial-item">
                    <div class="financial-label">Annual Savings</div>
                    <div class="financial-value">${formatCurrency(data.financial.annualSavings_INR)}</div>
                </div>
                <div class="financial-item">
                    <div class="financial-label">Payback Period</div>
                    <div class="financial-value">${data.financial.paybackYears.toFixed(1)} years</div>
                </div>
                <div class="financial-item">
                    <div class="financial-label">ROI Percentage</div>
                    <div class="financial-value">${data.financial.roi_percent.toFixed(1)}%</div>
                </div>
                <div class="financial-item">
                    <div class="financial-label">10-Year Net Savings</div>
                    <div class="financial-value">${formatCurrency(data.financial.netSavings10yr_INR)}</div>
                </div>
                <div class="financial-item">
                    <div class="financial-label">Subsidy Eligible</div>
                    <div class="financial-value"><span class="badge ${data.financial.subsidyEligible ? "excellent" : "average"}">${data.financial.subsidyEligible ? "Yes" : "No"}</span></div>
                </div>
            </div>
            ${data.financial.subsidyAmount_INR ? `
            <div class="highlight">
                <strong>Subsidy Information:</strong> You are eligible for a government subsidy of <strong>${formatCurrency(data.financial.subsidyAmount_INR)}</strong>, reducing your net installation cost to <strong>${formatCurrency(data.financial.netCost_INR || 0)}</strong>.
            </div>
            ` : ""}
        </div>
        
        <!-- Subsidies & Schemes -->
        <div class="section page-break">
            <h2 class="section-title">Available Government Schemes in ${data.location.state}</h2>
            ${
              data.subsidies.length > 0
                ? `
            <table>
                <thead>
                    <tr>
                        <th>Scheme Name</th>
                        <th>Maximum Subsidy</th>
                        <th>Eligibility</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.subsidies
                      .map(
                        (subsidy) => `
                    <tr>
                        <td><strong>${subsidy.name}</strong></td>
                        <td>${formatCurrency(subsidy.amount)}</td>
                        <td>${subsidy.eligibility}</td>
                    </tr>
                    `
                      )
                      .join("")}
                </tbody>
            </table>
            `
                : `<div class="highlight">Standard government subsidy of 15-25% available. Contact your state water authority for specific schemes.</div>`
            }
        </div>
        
        <!-- Environmental Impact -->
        <div class="section">
            <h2 class="section-title">Environmental Impact (Annual)</h2>
            <div class="grid">
                <div class="card">
                    <div class="card-label">Groundwater Recharge</div>
                    <div class="card-value">${formatNumber(data.environmental.groundwaterRecharge_kL)}</div>
                    <div class="card-unit">kL</div>
                </div>
                <div class="card">
                    <div class="card-label">CO₂ Emissions Saved</div>
                    <div class="card-value">${data.environmental.co2Savings_tonsPerYear.toFixed(2)}</div>
                    <div class="card-unit">tons</div>
                </div>
                <div class="card">
                    <div class="card-label">Water Independence</div>
                    <div class="card-value">${data.environmental.waterIndependenceDays}</div>
                    <div class="card-unit">days/year</div>
                </div>
            </div>
        </div>
        
        <!-- Recommendations -->
        <div class="section">
            <h2 class="section-title">AI-Powered Recommendations</h2>
            <ul class="list">
                ${data.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
            </ul>
        </div>
        
        <!-- Footer -->
        <div class="report-footer page-break">
            <div class="footer-text">
                <strong>RainCheck © 2026</strong> - Sustainable Rainwater Harvesting Analysis
            </div>
            <div class="footer-text">
                Data Source: India Meteorological Department (IMD), State Government Schemes, Open Street Map
            </div>
            <div class="footer-text">
                <em>This report provides preliminary analysis. Consult with water management professionals before implementation.</em>
            </div>
            <div class="footer-text" style="margin-top: 20px; color: #94a3b8;">
                Report generated on ${new Date(data.generatedAt).toLocaleString("en-IN")}
            </div>
        </div>
    </div>
</body>
</html>
  `;
}
