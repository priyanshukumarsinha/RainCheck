# RainCheck

RainCheck estimates whether collecting rainwater from a roof in India is worth it, then drafts a plan for building the system.

[Live site](https://rain-check-frontend.vercel.app)

> **Status: in progress.** Results are estimates, not professional advice. See the known limits below.

## What it does

1. **Analysis:** mark your roof on a map, enter your household and tank size, and see the water you could collect, the savings, the payback time and a score.
2. **Planning:** set your budget and preferences, and get a suggested tank, cost breakdown, subsidy links and timeline.

If a Gemini key is set, AI writes the summary and advice. Without one, the site uses built-in rules.

## Known limits

- Rainfall comes from a fixed list of nine cities. Other places use Delhi's figure, so enter your own rainfall if you know it.
- Subsidy details are typed into the code and vendor details may come from AI. Check both with the official source.
- Downloading the report works only when the backend runs on your own computer.

## Built with

| Part | Tools |
| --- | --- |
| Site | Next.js, React, TypeScript, Tailwind CSS, Leaflet, Recharts |
| Report service | Express, TypeScript |
| Workspace | pnpm and Turborepo |

## Run it

You need Node.js 20 or later and pnpm.

```bash
pnpm install
pnpm dev
```

The site runs on `http://localhost:3000` and the report service on `http://localhost:4000`.

## How the estimate works

```
water collected = roof area x yearly rainfall x roof factor, less 7% for first flush and evaporation
yearly saving   = water collected x price of water
payback         = installation cost / yearly saving
```

The code is in `apps/frontend/src/app/analysis/lib/feasibility.ts`.

## Next

- Rainfall for any location from a live source
- Move AI calls to the server
- Tests for the estimate

## Team

Built by Priyanshu Kumar Sinha and Sneha R. Presented at the DSI-DMMES 2026 International Conference.
