export interface Preferences {
  budget: "low" | "medium" | "high";
  goal: "partial" | "full";
  maintenance: "professional" | "diy";
}

export interface Plan {
  tank: { recommendedSizeL: number; daysCovered_percent: number; type: string; alternatives: string[]; justification: string };
  cost: { installationCost: number; items: { label: string; amountINR: number }[] };
  timeline: { title: string; desc: string; days: number }[];
  maintenance: string[];
}

type TankOption = { size: number; reliability: number };

const TANK_TYPES = ["HDPE Modular", "FRP", "Underground Concrete"];
const COST_SHARES = [
  ["Tank", 0.6],
  ["Filter and first-flush unit", 0.15],
  ["Pipes and fittings", 0.15],
  ["Labour and other costs", 0.1],
] as const;

/** Points of "days covered" worth giving up for a smaller, cheaper tank */
function allowedLoss({ goal, budget }: Preferences) {
  if (goal === "full") return 0;
  return { low: 6, medium: 3, high: 1 }[budget];
}

/** Picks the smallest tank that covers almost as many days as the best one. */
export function chooseTank(options: TankOption[], preferences: Preferences): TankOption {
  const best = Math.max(...options.map((option) => option.reliability));
  return [...options].sort((a, b) => a.size - b.size).find((option) => best - option.reliability <= allowedLoss(preferences))!;
}

/** Builds the plan from this home's own results. The same home and choices always give the same plan. */
export function buildPlan(report: any, installationCost: number, preferences: Preferences): Plan {
  const options: TankOption[] = report.charts.tankReliability;
  const tank = chooseTank(options, preferences);
  const biggest = options.reduce((a, b) => (b.size > a.size ? b : a));
  const type = preferences.budget === "high" ? "Underground Concrete" : "HDPE Modular";
  const litres = (value: number) => value.toLocaleString("en-IN");
  const isConcrete = type === "Underground Concrete";

  return {
    tank: {
      recommendedSizeL: tank.size,
      daysCovered_percent: tank.reliability,
      type,
      alternatives: TANK_TYPES.filter((other) => other !== type),
      justification:
        `A ${litres(tank.size)} L tank would be enough on ${tank.reliability}% of days with your roof, rain and daily use. ` +
        (tank.size === biggest.size
          ? "It is the largest size compared, and every smaller one covers fewer days."
          : `A ${litres(biggest.size)} L tank would cover ${biggest.reliability}%, so the extra size adds little.`) +
        (isConcrete ? " Concrete lasts long but needs digging and more time." : " A plastic tank costs less and goes in quickly."),
    },
    cost: {
      installationCost,
      items: COST_SHARES.map(([label, share]) => ({ label, amountINR: Math.round(installationCost * share) })),
    },
    timeline: [
      { title: "Check the site", desc: "Measure the roof and pipes, and choose a spot that can carry the weight of a full tank.", days: 2 },
      { title: "Get quotes", desc: "Ask at least three contractors for a written quote with the tank, filter, pipes and labour listed.", days: 7 },
      isConcrete
        ? { title: "Dig and build the tank", desc: "Excavate, build and waterproof the tank, then let the concrete cure.", days: 21 }
        : { title: "Prepare the base and place the tank", desc: "Lay a level base, then place the tank on it.", days: 3 },
      { title: "Connect the pipes and filter", desc: "Fit the first-flush unit and filter. Lead the overflow to a recharge pit or drain.", days: 2 },
      { title: "Test it", desc: "Run water through every pipe, look for leaks and check that the overflow works.", days: 1 },
    ],
    maintenance: [
      preferences.maintenance === "diy" ? "Clean the roof and gutters yourself before the monsoon." : "Book a roof, gutter and filter cleaning before the monsoon.",
      "Empty the first-flush unit after heavy rain.",
      "Clean the filter every month in the rainy season.",
      "Clean the tank once a year, when it is nearly empty.",
      "Do not drink the water unless it is treated and tested.",
    ],
  };
}
