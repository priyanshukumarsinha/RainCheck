/** Share of a typical Indian year's rain that falls in each month. Used only when real daily rain is not known. */
const TYPICAL_MONTHS = [0.02, 0.025, 0.03, 0.04, 0.07, 0.15, 0.28, 0.22, 0.1, 0.05, 0.02, 0.02];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const RAINS_EVERY = 3;

/** Splits a yearly rainfall total into twelve typical months. */
export function typicalMonths(annualRainfall_mm: number): number[] {
  const total = TYPICAL_MONTHS.reduce((a, b) => a + b, 0);
  return TYPICAL_MONTHS.map((share) => (annualRainfall_mm * share) / total);
}

/** One made-up year for a rainfall total the person typed in: rain every third day, heavier in the monsoon. */
export function typicalYear(annualRainfall_mm: number): number[] {
  const months = typicalMonths(annualRainfall_mm);
  return DAYS.flatMap((days, month) => {
    const rain = months[month] / Math.ceil(days / RAINS_EVERY);
    return Array.from({ length: days }, (_, day) => (day % RAINS_EVERY === 0 ? rain : 0));
  });
}

export interface TankYear {
  collected_L: number;
  used_L: number;
  overflow_L: number;
  /** Days on which the tank alone covered the whole day's need, 0 to 100 */
  daysCovered_percent: number;
}

/**
 * Follows the tank day by day and returns an average year.
 * Each day the home uses what was stored yesterday, then the rain is added and anything above the brim is lost.
 */
export function runTank(rain_mm: number[], litresPerMm: number, tankSize_L: number, dailyUse_L: number): TankYear {
  let stored = 0;
  let collected = 0;
  let used = 0;
  let overflow = 0;
  let covered = 0;

  for (const rain of rain_mm) {
    const taken = Math.min(dailyUse_L, stored);
    const arriving = rain * litresPerMm;
    const level = stored - taken + arriving;
    stored = Math.min(tankSize_L, level);

    collected += arriving;
    used += taken;
    overflow += level - stored;
    if (dailyUse_L > 0 && taken >= dailyUse_L) covered++;
  }

  const years = countYears(rain_mm);
  return {
    collected_L: collected / years,
    used_L: used / years,
    overflow_L: overflow / years,
    daysCovered_percent: rain_mm.length ? (covered / rain_mm.length) * 100 : 0,
  };
}

/** Rain in the driest year as a share of the average year. Null when there are fewer than five years. */
export function driestYear_percent(rain_mm: number[]): number | null {
  const years = countYears(rain_mm);
  if (years < 5) return null;
  const days = rain_mm.length / years;
  const totals = Array.from({ length: years }, (_, i) =>
    rain_mm.slice(Math.round(i * days), Math.round((i + 1) * days)).reduce((a, b) => a + b, 0)
  );
  const average = totals.reduce((a, b) => a + b, 0) / years;
  return average > 0 ? Math.round((Math.min(...totals) / average) * 100) : null;
}

function countYears(rain_mm: number[]) {
  return Math.max(1, Math.round(rain_mm.length / 365.25));
}
