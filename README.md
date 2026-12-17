# Alpha Atlas

Concept redesign of Responsible Alpha’s U.S. Plastics dashboard page. Built by AccellionX. Not an official Responsible Alpha page.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Map: `d3-geo` + `us-atlas` topojson (no API keys)
- Static export (`output: "export"`), ready for Vercel

## Data

Sample facilities in `src/data/sample-facilities.ts` are fictional placeholders for layout. They are not sourced from Bloomberg, NexantECA, or the live Tableau dashboard.

## Develop

Requires Node 20+.

```bash
nvm use
npm install
npm run dev
```

## Build / deploy

```bash
npm run build
```

Static files land in `out/`. Deploy that folder (or the repo) to Vercel.

## Brand notes

Colors corrected from the live Responsible Alpha site CSS variables:

- Ink `#102E48` (`--ra-ink`)
- Green `#61926B` (`--ra-accent`)
- Cream `#F9F4EB` (`--ra-surface`)
- Navy `#334878` (`--ra-navy`)
