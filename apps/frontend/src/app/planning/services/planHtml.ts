import { amount, card, longDate, page, rupees, safeText, section } from "../../../lib/printPage.ts";
import type { Plan } from "./buildPlan.ts";

const list = (steps: string[]) => `<ul class="list">${steps.map((step) => `<li>${safeText(step)}</li>`).join("")}</ul>`;

/** Builds the plan as one HTML page, ready to print. */
export function buildPlanHtml(plan: Plan, city: string, now = new Date()): string {
  return page(`RainCheck plan for ${city}`, "Rainwater Harvesting Plan", `${city}, ${longDate(now)}`, `
${section("Tank", [
    card("Suggested size", amount(plan.tank.recommendedSizeL), "litres"),
    card("Type", safeText(plan.tank.type)),
    card("Days the tank is enough", amount(plan.tank.daysCovered_percent, "%")),
  ])}
    <div class="section"><p>${safeText(plan.tank.justification)}</p></div>
${section(`Your budget of ${rupees(plan.cost.installationCost)}, split roughly`, plan.cost.items.map((item) => card(item.label, rupees(item.amountINR))))}
    <div class="section">
      <h2>Steps</h2>
      ${list(plan.timeline.map((step) => `${step.title} (about ${step.days} ${step.days === 1 ? "day" : "days"}). ${step.desc}`))}
    </div>
    <div class="section">
      <h2>Care</h2>
      ${list(plan.maintenance)}
    </div>
    <div class="section">
      <h2>Before you pay anyone</h2>
      ${list([
        "Get three written quotes.",
        "Ask your municipal office about rules, tax rebates and approvals. Some must come before the work starts.",
      ])}
    </div>`);
}
