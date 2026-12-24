export interface RainfallData {
  annualRainfall_mm: number;
  monthlyData: { month: string; rainfall_mm: number }[];
  /** Rain on each day of the record, oldest first */
  dailyRain_mm: number[];
  source: string;
  lastUpdated: string;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const YEARS = 10;

type Daily = { time: string[]; precipitation_sum: (number | null)[] };

/** Turns daily rain into an average year. Days without a reading are skipped. */
export function averageRainfall(daily: Daily) {
  const months = new Array(12).fill(0);
  const years = new Set<string>();
  let readings = 0;

  daily.time.forEach((day, i) => {
    const rain = daily.precipitation_sum[i];
    if (rain === null || rain === undefined) return;
    readings++;
    years.add(day.slice(0, 4));
    months[Number(day.slice(5, 7)) - 1] += rain;
  });

  // Too many gaps would make a wet place look dry
  if (years.size === 0 || readings < daily.time.length * 0.9) return null;

  const monthly = months.map((total) => total / years.size);
  return {
    annualRainfall_mm: Math.round(monthly.reduce((a, b) => a + b, 0)),
    monthlyData: monthly.map((rain, i) => ({ month: MONTHS[i], rainfall_mm: Math.round(rain) })),
    dailyRain_mm: daily.precipitation_sum.map((rain) => rain ?? 0),
  };
}

/**
 * Average rainfall for the last ten full years at this exact place.
 * Returns null when it cannot be found, so the person can type their own figure.
 */
export async function fetchRainfall(
  latitude: number,
  longitude: number,
  open: typeof fetch = fetch,
  today = new Date()
): Promise<RainfallData | null> {
  const lastYear = today.getUTCFullYear() - 1;
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: `${lastYear - YEARS + 1}-01-01`,
    end_date: `${lastYear}-12-31`,
    daily: "precipitation_sum",
    timezone: "auto",
  });

  try {
    const response = await open(`https://archive-api.open-meteo.com/v1/archive?${query}`);
    if (!response.ok) return null;
    const { daily } = await response.json();
    const average = averageRainfall(daily);
    return average && {
      ...average,
      source: `Open-Meteo weather archive, ${lastYear - YEARS + 1} to ${lastYear} average`,
      lastUpdated: today.toISOString().slice(0, 10),
    };
  } catch {
    return null;
  }
}
