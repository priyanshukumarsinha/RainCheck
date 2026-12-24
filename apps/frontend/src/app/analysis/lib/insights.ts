/** The only facts sent to the AI: numbers, never names or addresses. */
export interface InsightNumbers {
  score: number;
  annualRainfall_mm: number;
  roofArea_m2: number;
  tankSize_L: number;
  coverage_percent: number;
  daysCovered_percent: number;
  biggerTankDays_percent: number;
  usedWater_L: number;
  overflow_L: number;
  annualSavings_INR: number;
  /** 0 when the system never pays back */
  paybackYears: number;
}

export interface Insights {
  verdict: string;
  message: string;
  recommendations: string[];
  source: "gemini" | "rules";
}

const LIMITS: Record<keyof InsightNumbers, number> = {
  score: 100,
  annualRainfall_mm: 20000,
  roofArea_m2: 1e6,
  tankSize_L: 1e8,
  coverage_percent: 100,
  daysCovered_percent: 100,
  biggerTankDays_percent: 100,
  usedWater_L: 1e10,
  overflow_L: 1e11,
  annualSavings_INR: 1e10,
  paybackYears: 1e7,
};

/** Keeps the known numbers and nothing else. Null when one is missing or impossible. */
export function readNumbers(body: unknown): InsightNumbers | null {
  if (!body || typeof body !== "object") return null;
  const numbers = {} as InsightNumbers;
  for (const key of Object.keys(LIMITS) as (keyof InsightNumbers)[]) {
    const value = (body as Record<string, unknown>)[key];
    if (typeof value !== "number" || !(value >= 0 && value <= LIMITS[key])) return null;
    numbers[key] = value;
  }
  return numbers;
}

/** The verdict always comes from the score, so the words can never disagree with the number. */
export function verdictFor(score: number) {
  if (score >= 75) return "Highly Feasible";
  if (score >= 50) return "Moderately Feasible";
  return "Low Feasibility";
}

const litres = (value: number) => `${Math.round(value).toLocaleString("en-IN")} L`;

/** Advice worked out from the numbers. Used when there is no AI key or the AI does not answer. */
export function ruleInsights(n: InsightNumbers): Insights {
  const recommendations = [
    "Fit a first-flush diverter and a mesh filter, and clean the gutters before the monsoon.",
  ];

  const gain = n.biggerTankDays_percent - n.daysCovered_percent;
  if (gain >= 5) {
    recommendations.push(
      `Consider a bigger tank. Doubling it would cover ${n.biggerTankDays_percent}% of days instead of ${n.daysCovered_percent}%.`
    );
  } else {
    recommendations.push(
      `A bigger tank would not help much. Doubling it changes the days covered from ${n.daysCovered_percent}% to ${n.biggerTankDays_percent}%.`
    );
  }

  if (n.overflow_L > n.usedWater_L * 0.25) {
    recommendations.push(`About ${litres(n.overflow_L)} a year would overflow. Lead it to a recharge pit.`);
  }
  if (n.coverage_percent < 60) {
    recommendations.push("Use the rainwater for toilets, washing and cleaning first, so that it replaces as much supplied water as possible.");
  }
  if (!n.paybackYears || n.paybackYears > 10) {
    recommendations.push("Piped water is cheap, so savings alone pay back slowly. The case is stronger if you buy tanker water.");
  }

  const payback = n.paybackYears ? `The cost comes back in about ${n.paybackYears} years.` : "The savings do not cover the cost.";
  return {
    verdict: verdictFor(n.score),
    message: `Rain could supply ${n.coverage_percent}% of the water this home uses, and the tank alone would be enough on ${n.daysCovered_percent}% of days. ${payback}`,
    recommendations,
    source: "rules",
  };
}

/** Asks our own server for the advice. Falls back to the rules, so the page always has an answer. */
export async function getInsights(numbers: InsightNumbers, open: typeof fetch = fetch): Promise<Insights> {
  try {
    const response = await open("/api/insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(numbers),
    });
    if (response.ok) return await response.json();
  } catch {
    // Offline or blocked: the rules below still work
  }
  return ruleInsights(numbers);
}
