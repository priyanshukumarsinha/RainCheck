"use client";

/**
 * Planning PDF Generator Service
 * Generates a comprehensive implementation plan PDF
 */

export interface PlanningPdfData {
  analysis: {
    roofArea: number;
    annualRainfall: number;
    annualHarvest: number;
    tankSize: number;
    feasibility: string;
    economicAnalysis: {
      installationCost: number;
      paybackPeriod: number;
      roi: number;
      netSavings10yr: number;
      subsidyEligible: boolean;
    };
    environmentalImpact: {
      groundwaterRecharge: number;
      co2SavedTons: number;
    };
    climateTrend: {
      climateResilience: string;
    };
  };
  plan: {
    cost?: Record<string, any>;
    subsidies?: Array<Record<string, any>>;
    vendors?: Array<Record<string, any>>;
    timeline?: Array<Record<string, any>>;
    tank?: Record<string, any>;
  };
  preferences?: Record<string, any>;
  generatedAt?: string;
}

/**
 * Generate and download a planning PDF
 */
export async function generatePlanningPdf(data: PlanningPdfData): Promise<void> {
  try {
    console.log("📤 Generating planning PDF...", data);

    const html = buildHtml(data);

    // Open in new tab
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.open();
      newWindow.document.write(html);
      newWindow.document.close();

      // Print dialog
      setTimeout(() => {
        newWindow.print();
      }, 500);
    } else {
      downloadAsHTML(html, "raincheck-implementation-plan.html");
    }

    console.log("✅ Planning PDF generated successfully");
  } catch (error) {
    console.error("❌ Planning PDF generation failed:", error);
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

/**
 * Build complete HTML document for planning PDF
 */
function buildHtml(data: PlanningPdfData): string {
  const { analysis, plan, preferences } = data;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(val);

  const formatNumber = (val: number) =>
    new Intl.NumberFormat("en-IN").format(Math.round(val));

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RainCheck Implementation Plan</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0a0a0c 0%, #1a0f06 100%);
            color: #e5e7eb;
            line-height: 1.6;
            padding: 20px;
        }
        .container {
            max-width: 900px;
            margin: 0 auto;
            background: rgba(15, 18, 20, 0.8);
            border: 1px solid rgba(255, 193, 7, 0.2);
            border-radius: 12px;
            padding: 40px;
        }
        .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 2px solid rgba(255, 184, 77, 0.3);
            padding-bottom: 20px;
        }
        h1 {
            font-size: 2.5em;
            background: linear-gradient(135deg, #fbb600 0%, #10b980 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 10px;
        }
        h2 {
            font-size: 1.5em;
            color: #fcc34d;
            margin: 30px 0 15px 0;
            padding-bottom: 10px;
            border-bottom: 1px solid rgba(255, 184, 77, 0.2);
        }
        h3 {
            font-size: 1.1em;
            color: #10b981;
            margin-top: 20px;
            margin-bottom: 10px;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .card {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 184, 77, 0.1);
            border-radius: 8px;
            padding: 20px;
        }
        .card-label {
            font-size: 0.85em;
            color: #9ca3af;
            margin-bottom: 8px;
            text-transform: uppercase;
        }
        .card-value {
            font-size: 1.5em;
            font-weight: 600;
            color: #fcc34d;
        }
        .timeline {
            margin: 20px 0;
        }
        .timeline-item {
            display: flex;
            gap: 20px;
            margin-bottom: 20px;
            padding-left: 20px;
            border-left: 3px solid #10b981;
        }
        .timeline-num {
            background: #10b981;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            margin-top: 5px;
        }
        .timeline-content h4 {
            color: #10b981;
            margin-bottom: 5px;
        }
        .timeline-content p {
            color: #d1d5db;
            font-size: 0.95em;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid rgba(255, 184, 77, 0.1);
        }
        th {
            background: rgba(255, 184, 77, 0.1);
            color: #fcc34d;
            font-weight: 600;
        }
        .highlight {
            background: rgba(16, 185, 129, 0.1);
            padding: 15px;
            border-left: 4px solid #10b981;
            border-radius: 4px;
            margin: 20px 0;
        }
        .section-meta {
            color: #9ca3af;
            font-size: 0.9em;
            margin-top: 10px;
        }
        @media print {
            body {
                background: white;
                color: black;
            }
            .container {
                box-shadow: none;
                border: none;
                background: white;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔨 RainCheck Implementation Plan</h1>
            <p style="color: #9ca3af; margin-top: 10px;">
                Personalized roadmap for your rainwater harvesting system
            </p>
            <p style="color: #6b7280; font-size: 0.9em; margin-top: 5px;">
                Generated on ${new Date().toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
            </p>
        </div>

        <!-- Quick Facts --> 
        <div class="section">
            <h2>📋 Quick Facts</h2>
            <div class="grid">
                <div class="card">
                    <div class="card-label">Roof Area</div>
                    <div class="card-value">${formatNumber(analysis.roofArea)}</div>
                    <div style="font-size: 0.85em; color: #6b7280;">m²</div>
                </div>
                <div class="card">
                    <div class="card-label">Annual Harvest</div>
                    <div class="card-value">${formatNumber(analysis.annualHarvest / 1000)}</div>
                    <div style="font-size: 0.85em; color: #6b7280;">kL</div>
                </div>
                <div class="card">
                    <div class="card-label">Tank Size</div>
                    <div class="card-value">${formatNumber(analysis.tankSize)}</div>
                    <div style="font-size: 0.85em; color: #6b7280;">liters</div>
                </div>
                <div class="card">
                    <div class="card-label">Installation Cost</div>
                    <div class="card-value">${formatCurrency(analysis.economicAnalysis.installationCost)}</div>
                </div>
            </div>
        </div>

        <!-- Financial Summary -->
        <div class="section">
            <h2>💰 Investment & Returns</h2>
            <div class="highlight">
                <strong style="color: #fcc34d;">Payback Period: ${analysis.economicAnalysis.paybackPeriod.toFixed(1)} years</strong><br>
                <strong style="color: #10b981;">ROI: ${analysis.economicAnalysis.roi.toFixed(1)}%</strong><br>
                <strong>10-Year Net Savings: ${formatCurrency(analysis.economicAnalysis.netSavings10yr)}</strong><br>
                ${analysis.economicAnalysis.subsidyEligible ? "<strong style='color: #34d399;'>✓ Eligible for government subsidies</strong>" : ""}
            </div>
        </div>

        <!-- Implementation Timeline -->
        ${plan.timeline && plan.timeline.length > 0 ? `
            <div class="section">
                <h2>📅 Implementation Timeline</h2>
                <div class="timeline">
                    ${plan.timeline.map((item: any, idx: number) => `
                        <div class="timeline-item">
                            <div class="timeline-num">${idx + 1}</div>
                            <div class="timeline-content">
                                <h4>${item.phase || item.name || "Phase " + (idx + 1)}</h4>
                                <p>${item.description || item.details || ""}</p>
                                <p style="font-size: 0.85em; color: #9ca3af;">Duration: ${item.duration || "—"}</p>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        ` : ""}

        <!-- Tank Recommendation -->
        ${plan.tank ? `
            <div class="section">
                <h2>🏗️ Tank Specifications</h2>
                <table>
                    <tr>
                        <th>Parameter</th>
                        <th>Value</th>
                    </tr>
                    <tr>
                        <td>Tank Type</td>
                        <td>${plan.tank.type || "Reinforced Concrete"}</td>
                    </tr>
                    <tr>
                        <td>Capacity</td>
                        <td>${formatNumber(plan.tank.capacity || analysis.tankSize)} liters</td>
                    </tr>
                    <tr>
                        <td>Material</td>
                        <td>${plan.tank.material || "Concrete with waterproofing"}</td>
                    </tr>
                    <tr>
                        <td>Estimated Cost</td>
                        <td>${formatCurrency(plan.tank.cost || analysis.economicAnalysis.installationCost * 0.4)}</td>
                    </tr>
                </table>
            </div>
        ` : ""}

        <!-- Subsidies -->
        ${plan.subsidies && plan.subsidies.length > 0 ? `
            <div class="section">
                <h2>💵 Available Subsidies & Incentives</h2>
                ${plan.subsidies.map((subsidy: any) => `
                    <div style="margin-bottom: 20px; padding: 15px; background: rgba(16, 185, 129, 0.05); border-left: 4px solid #10b981; border-radius: 4px;">
                        <strong style="color: #10b981;">${subsidy.name || subsidy.scheme}</strong><br>
                        <p style="color: #d1d5db; margin-top: 5px; font-size: 0.95em;">
                            ${subsidy.description || subsidy.details || ""}
                        </p>
                        ${subsidy.amount ? `<strong style="color: #fcc34d;">Amount: ${formatCurrency(subsidy.amount)}</strong>` : ""}
                    </div>
                `).join("")}
            </div>
        ` : ""}

        <!-- Vendors -->
        ${plan.vendors && plan.vendors.length > 0 ? `
            <div class="section">
                <h2>🏢 Recommended Vendors</h2>
                <table>
                    <tr>
                        <th>Company</th>
                        <th>Specialty</th>
                        <th>Contact</th>
                    </tr>
                    ${plan.vendors.slice(0, 5).map((vendor: any) => `
                        <tr>
                            <td>${vendor.name || "—"}</td>
                            <td>${vendor.specialty || vendor.service || "RWH Solutions"}</td>
                            <td>${vendor.contact || vendor.phone || "—"}</td>
                        </tr>
                    `).join("")}
                </table>
            </div>
        ` : ""}

        <!-- Cost Breakdown -->
        ${plan.cost ? `
            <div class="section">
                <h2>💳 Cost Breakdown</h2>
                <table>
                    <tr>
                        <th>Component</th>
                        <th>Cost</th>
                    </tr>
                    ${Object.entries(plan.cost).map(([key, val]: any) => `
                        <tr>
                            <td>${key.replace(/_/g, " ").toUpperCase()}</td>
                            <td>${typeof val === "number" ? formatCurrency(val) : val}</td>
                        </tr>
                    `).join("")}
                    <tr style="font-weight: bold; background: rgba(255, 184, 77, 0.05);">
                        <td>Total</td>
                        <td>${formatCurrency(
                          Object.values(plan.cost).reduce((sum: number, val: any) => 
                            sum + (typeof val === "number" ? val : 0), 0)
                        )}</td>
                    </tr>
                </table>
            </div>
        ` : ""}

        <!-- Environmental Impact -->
        <div class="section">
            <h2>🌍 Environmental Impact (Annual)</h2>
            <div class="grid">
                <div class="card">
                    <div class="card-label">Groundwater Recharge</div>
                    <div class="card-value">${formatNumber(analysis.environmentalImpact.groundwaterRecharge / 1000)}</div>
                    <div style="font-size: 0.85em; color: #6b7280;">kL</div>
                </div>
                <div class="card">
                    <div class="card-label">CO₂ Reduction</div>
                    <div class="card-value">${analysis.environmentalImpact.co2SavedTons.toFixed(2)}</div>
                    <div style="font-size: 0.85em; color: #6b7280;">tons</div>
                </div>
                <div class="card">
                    <div class="card-label">Climate Resilience</div>
                    <div class="card-value" style="color: #34d399;">${analysis.climateTrend.climateResilience}</div>
                </div>
            </div>
        </div>

        <!-- Next Steps -->
        <div class="section">
            <h2>🚀 Next Steps</h2>
            <ol style="margin-left: 20px; color: #d1d5db;">
                <li style="margin-bottom: 10px;">Review this plan with a structural engineer</li>
                <li style="margin-bottom: 10px;">Get quotes from recommended vendors</li>
                <li style="margin-bottom: 10px;">Apply for government subsidies and incentives</li>
                <li style="margin-bottom: 10px;">Finalize procurement and contracts</li>
                <li style="margin-bottom: 10px;">Begin installation according to timeline</li>
                <li style="margin-bottom: 10px;">Set up maintenance schedules</li>
            </ol>
        </div>

        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255, 184, 77, 0.2); color: #6b7280; font-size: 0.85em;">
            <p>RainCheck © 2024 • Sustainable Rainwater Harvesting</p>
            <p style="margin-top: 10px; font-size: 0.8em;">This plan is a preliminary assessment based on provided data. Always consult with a water management professional before implementation.</p>
        </div>
    </div>
</body>
</html>
  `;
}
