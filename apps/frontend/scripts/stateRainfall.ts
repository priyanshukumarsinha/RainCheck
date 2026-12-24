// Looks up average yearly rain at each state capital and saves it for the landing page map.
// Run it again when a new year of data is out: node --experimental-strip-types scripts/stateRainfall.ts
import { writeFileSync } from "node:fs";
import { fetchRainfall } from "../src/services/rainfall.ts";

// State names are spelled as in public/india_states.geojson
const CAPITALS: Record<string, [string, number, number]> = {
  "Andaman and Nicobar": ["Port Blair", 11.62, 92.73],
  "Andhra Pradesh": ["Amaravati", 16.51, 80.52],
  "Arunachal Pradesh": ["Itanagar", 27.1, 93.62],
  "Assam": ["Dispur", 26.14, 91.79],
  "Bihar": ["Patna", 25.61, 85.14],
  "Chandigarh": ["Chandigarh", 30.73, 76.78],
  "Chhattisgarh": ["Raipur", 21.25, 81.63],
  "Dadra and Nagar Haveli": ["Silvassa", 20.27, 73.01],
  "Daman and Diu": ["Daman", 20.41, 72.83],
  "Delhi": ["New Delhi", 28.61, 77.21],
  "Goa": ["Panaji", 15.49, 73.83],
  "Gujarat": ["Gandhinagar", 23.22, 72.65],
  "Haryana": ["Chandigarh", 30.73, 76.78],
  "Himachal Pradesh": ["Shimla", 31.1, 77.17],
  "Jammu and Kashmir": ["Srinagar", 34.08, 74.8],
  "Jharkhand": ["Ranchi", 23.34, 85.31],
  "Karnataka": ["Bengaluru", 12.97, 77.59],
  "Kerala": ["Thiruvananthapuram", 8.52, 76.94],
  "Lakshadweep": ["Kavaratti", 10.57, 72.64],
  "Madhya Pradesh": ["Bhopal", 23.26, 77.41],
  "Maharashtra": ["Mumbai", 19.08, 72.88],
  "Manipur": ["Imphal", 24.82, 93.94],
  "Meghalaya": ["Shillong", 25.58, 91.89],
  "Mizoram": ["Aizawl", 23.73, 92.72],
  "Nagaland": ["Kohima", 25.67, 94.11],
  "Orissa": ["Bhubaneswar", 20.3, 85.82],
  "Puducherry": ["Puducherry", 11.94, 79.81],
  "Punjab": ["Chandigarh", 30.73, 76.78],
  "Rajasthan": ["Jaipur", 26.91, 75.79],
  "Sikkim": ["Gangtok", 27.33, 88.61],
  "Tamil Nadu": ["Chennai", 13.08, 80.27],
  "Tripura": ["Agartala", 23.83, 91.29],
  "Uttar Pradesh": ["Lucknow", 26.85, 80.95],
  "Uttaranchal": ["Dehradun", 30.32, 78.03],
  "West Bengal": ["Kolkata", 22.57, 88.36]
};

const states: Record<string, { capital: string; rainfall_mm: number }> = {};
let source = "";
for (const [state, [capital, latitude, longitude]] of Object.entries(CAPITALS)) {
  // The free service limits lookups per minute, so wait and ask again when it says no
  let rain = await fetchRainfall(latitude, longitude);
  for (let tries = 0; !rain && tries < 5; tries++) {
    await new Promise((resolve) => setTimeout(resolve, 65000));
    rain = await fetchRainfall(latitude, longitude);
  }
  if (!rain) throw new Error(`No rainfall for ${capital}`);
  states[state] = { capital, rainfall_mm: rain.annualRainfall_mm };
  source = rain.source;
  await new Promise((resolve) => setTimeout(resolve, 1500));
}
writeFileSync(new URL("../src/data/stateRainfall.json", import.meta.url), JSON.stringify({ source, states }, null, 2) + "\n");
