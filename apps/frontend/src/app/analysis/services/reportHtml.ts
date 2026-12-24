import { amount, card, longDate, page, rupees, safeText, section } from "../../../lib/printPage.ts";
import type { StoredReport } from "../lib/report.ts";

/** Builds the whole report as one HTML page from a finished analysis. No server is needed. */
export function buildReportHtml(report: StoredReport | null, now = new Date()): string {
  const { summary = {}, financials = {}, environmentalImpact = {}, hydrology = {}, climateTrend = {} }: StoredReport = report ?? {};
  const insights: NonNullable<StoredReport["aiGeneratedInsights"]> = report?.aiGeneratedInsights ?? {};
  const driest = climateTrend.driestYear_percent;

  const place = summary.city || "your home";
  return page(`RainCheck report for ${place}`, "RainCheck Feasibility Report", `${place}, ${longDate(now)}`, `
    <div class="section">
      <div class="highlight">
        <h3 style="margin-top: 0;">${safeText(insights.verdict || summary.finalVerdict || "Result")}: ${amount(summary.score)} out of 100</h3>
        <p>${safeText(insights.message)}</p>
      </div>
    </div>
${section("Your home", [
    card("Roof area", amount(summary.roofArea_m2), "m²"),
    card("Yearly rainfall", amount(summary.annualRainfall_mm), "mm"),
    card("Tank size", amount(summary.tankSize_L), "litres"),
    card("Water needed", amount(summary.annualDemand_kL), "thousand litres a year"),
  ])}
${section("Water", [
    card("Collected", amount(summary.annualHarvest_kL), "thousand litres a year"),
    card("Used at home", amount(hydrology.usedWater_L), "litres a year"),
    card("Overflow", amount(hydrology.overflowLoss_L), "litres a year, which a recharge pit could take"),
    card("Share of need covered", amount(summary.coverage_percent, "%")),
    card("Days the tank was enough", amount(report?.reliability?.reliability_percent, "%")),
    ...(typeof driest === "number" ? [card("Rain in the driest year", amount(driest, "%"), "of an average year")] : []),
  ])}
${section("Money", [
    card("Installation cost", rupees(financials.installationCost_INR)),
    card("Yearly savings", rupees(financials.annualSavings_INR)),
    card("Payback", amount(financials.paybackYears), "years"),
    card("Yearly return", amount(financials.roi_percent, "%")),
    card("Net result after 10 years", rupees(financials.netSavings10yr)),
  ])}
${section("Environment", [
    card("Carbon dioxide avoided", amount(kilograms(environmentalImpact.co2Saved_tons_perYear)), "kg a year"),
    card("Tanker trips avoided", amount(environmentalImpact.tankerTripsAvoided), "a year"),
  ])}

    <div class="section">
      <h2>What to do next</h2>
      <ul class="list">${(insights.recommendations ?? []).map((step: unknown) => `<li>${safeText(step)}</li>`).join("")}</ul>
    </div>

    <div class="section">
      <h2>How this was worked out</h2>
      <p>Rainfall source: ${safeText(report?.locationData?.rainfallSource || "the figure you entered")}.</p>
      <p>The tank is followed day by day. 5% of rain is taken off for the first flush and 2% for evaporation. Costs, water price and daily use are your own figures.</p>
      <p>Roof factor: ${amount(hydrology.runoffCoefficient)}. National Water Mission guidelines give 0.80 for a concrete roof and 0.85 for tin or asbestos. The figure for tile and other roofs is our assumption, and so are the 5% and 2% above.</p>
      <p>Carbon dioxide: 1.13 units of electricity per 1,000 litres (national average for water and sewage pumping, IIHS 2025) and 0.727 kg per unit (Central Electricity Authority, 2023-24).</p>
    </div>
`);
}

function kilograms(tons: unknown) {
  return typeof tons === "number" ? tons * 1000 : null;
}
