# RainCheck

RainCheck estimates whether collecting rainwater from a roof in India is worth it, then drafts a plan for building the system.

[Live site](https://rain-check-frontend.vercel.app)

> **Status: in progress.** Results are estimates, not professional advice. See the known limits below.

## What it does

1. **Analysis:** mark your roof on a map, enter your household and tank size, and see the water you could collect, the savings, the payback time and a score. Rainfall is a ten-year average for the exact place, from [Open-Meteo](https://open-meteo.com).
2. **Compare:** save results with different tanks or budgets and see them side by side. They stay in your browser.
3. **Planning:** set your budget and preferences, and get a suggested tank, cost breakdown, places to ask for help and a timeline.

If a Gemini key is set, AI explains the result in words. Without one, the site uses built-in rules. The score never comes from AI.

## Known limits

- If rainfall cannot be found for a place, the site asks for your own figure.
- The 5% first-flush loss, the 2% evaporation loss and the roof factor for tile are assumptions.
- Water price, installation cost and daily use are your own figures.
- Saved reports are lost if you clear the browser's data.

## Built with

| Part | Tools |
| --- | --- |
| Site | Next.js, React, TypeScript, Tailwind CSS, Leaflet, Recharts |
| Workspace | pnpm and Turborepo |

## Run it

You need Node.js 20 or later and pnpm.

```bash
pnpm install
pnpm dev
```

The site runs on `http://localhost:3000`. It needs no keys. For AI advice, copy the Gemini lines from `.env.local.example` to `apps/frontend/.env.local`.

`apps/backend` is an earlier report service. The site no longer uses it.

## Tests

```bash
cd apps/frontend
pnpm test
```

The tests use sample weather, so they need no internet. One of them checks a house that was worked out by hand.

## How the estimate works

The tank is followed day by day over ten years of rain:

```
rain collected = roof area x rain that day x roof factor, less 7% for first flush and evaporation
water used     = the day's need, or whatever is in the tank if that is less
overflow       = anything above the size of the tank
yearly saving  = water used in a year x price of water
payback        = installation cost / yearly saving
```

| Figure | Value | Source |
| --- | --- | --- |
| Roof factor, concrete | 0.80 | [National Water Mission guidelines](https://nwm.gov.in/sites/default/files/RWH_Structures_final.pdf), page 8 |
| Roof factor, metal | 0.85 | Same table, for tin or asbestos |
| Roof factor, tile and other | 0.75 | Our assumption |
| Electricity to supply 1,000 litres | 1.13 kWh | National average for water and sewage, [IIHS 2025](https://iihs.co.in/knowledge-gateway/wp-content/uploads/2026/06/20251124_Flow-Report_Print.pdf), page 9 |
| Carbon dioxide per kWh | 0.727 kg | [Central Electricity Authority](https://cea.nic.in/wp-content/uploads/2021/03/User_Guide_Version_20.0.pdf), 2023-24 |

The Central Ground Water Board says [asbestos roofs are not suitable](https://www.cgwb.gov.in/cgwbpnm/download/1340) for rooftop harvesting, so the site warns about them.

The code is in `apps/frontend/src/app/analysis/lib`.

## Team

Built by Priyanshu Kumar Sinha and Sneha R. Presented at the DSI-DMMES 2026 International Conference.
