import { dashboardCards } from "@/data/dashboards";
import DashboardThumb from "@/components/DashboardThumb";

export function ConceptBanner() {
  return (
    <div className="border-b border-ink/10 bg-ink px-3 py-1.5 text-center text-[10px] leading-snug text-white/90 sm:px-4 sm:py-2 sm:text-xs">
      Concept by AccellionX for Responsible Alpha. Not an official page.
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-ink/10 bg-white px-4 py-2.5 md:py-4">
      <div className="mx-auto flex max-w-6xl items-baseline justify-between gap-4">
        <p className="font-heading text-lg font-semibold tracking-tight text-ink md:text-2xl">
          Alpha Atlas
        </p>
        <p className="text-[11px] text-ink/55 md:text-xs">Concept redesign</p>
      </div>
    </header>
  );
}

export function PageIntro() {
  return (
    <div className="space-y-1.5 md:space-y-3">
      <h1 className="font-heading text-[1.35rem] font-semibold leading-tight text-ink sm:text-3xl md:text-4xl">
        U.S. Plastics: Capacity, Supply Chain and Production
      </h1>
      <p className="text-xs text-ink/65 md:text-sm">
        2019 capacity data | Sources accessed February 2022
      </p>
    </div>
  );
}

export function KeyFinding() {
  return (
    <p className="font-heading text-xl font-semibold leading-snug text-ink sm:text-3xl md:text-[2.35rem] md:leading-tight">
      84% of U.S. plastics production sits along the Gulf Coast of Texas and
      Louisiana.
    </p>
  );
}

export function WhatDataShows() {
  return (
    <section aria-labelledby="data-shows-heading" className="space-y-4">
      <h2
        id="data-shows-heading"
        className="font-heading text-2xl font-semibold text-ink md:text-3xl"
      >
        What the data shows
      </h2>
      <ul className="space-y-4 text-base leading-relaxed text-ink/85 md:text-lg">
        <li className="border-l-2 border-green pl-4">
          Largest producers in 2019 included ExxonMobil, Dow, LyondellBasell,
          Westlake Chemical and Formosa Plastics
        </li>
        <li className="border-l-2 border-green pl-4">
          HDPE, PVC, polypropylene and LLDPE are produced in the greatest
          quantity
        </li>
        <li className="border-l-2 border-green pl-4">
          Benzene, a known human carcinogen, is used early in making some
          plastics
        </li>
      </ul>
    </section>
  );
}

export function Methodology() {
  return (
    <section aria-labelledby="methodology-heading">
      <details className="group border border-ink/15 bg-white open:bg-cream/40">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-heading text-lg font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green [&::-webkit-details-marker]:hidden">
          <span id="methodology-heading">Methodology and sources</span>
          <span
            className="text-ink/50 transition-transform group-open:rotate-180"
            aria-hidden
          >
            ▾
          </span>
        </summary>
        <div className="border-t border-ink/10 px-4 py-4 text-sm leading-relaxed text-ink/80">
          Facility-level 2019 capacity data from Bloomberg Finance L.P. and
          NexantECA, accessed February 2022. Corporate structuring from Bloomberg
          Finance L.P., Moody&apos;s Bureau van Dijk Orbis and corporate filings.
        </div>
      </details>
    </section>
  );
}

export function DashboardGrid() {
  return (
    <section aria-labelledby="template-heading" className="space-y-5">
      <div>
        <h2
          id="template-heading"
          className="font-heading text-2xl font-semibold text-ink md:text-3xl"
        >
          One template, seven dashboards
        </h2>
        <p className="mt-2 text-sm text-ink/70 md:text-base">
          Matching cards that open the live Responsible Alpha pages.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardCards.map((card) => (
          <li key={card.href}>
            <a
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col border border-ink/15 bg-white transition-colors hover:border-ink/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <div className="aspect-[16/9] border-b border-ink/10 bg-cream">
                <DashboardThumb thumb={card.thumb} />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-green">
                  {card.topic}
                </span>
                <span className="font-heading text-base font-semibold leading-snug text-ink">
                  {card.title}
                </span>
                <span className="mt-auto pt-2 text-xs text-ink/55">
                  {card.dataYear === "Data year to confirm"
                    ? card.dataYear
                    : `Data year ${card.dataYear}`}
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function WhatChanged() {
  return (
    <section aria-labelledby="changed-heading" className="space-y-4">
      <h2
        id="changed-heading"
        className="font-heading text-2xl font-semibold text-ink md:text-3xl"
      >
        What changed on this page
      </h2>
      <ul className="space-y-2 text-sm leading-relaxed text-ink/80 md:text-base">
        <li>Article appears once, not twice</li>
        <li>Static screenshot removed, one live dashboard</li>
        <li>Map comes before filters on phones</li>
        <li>Data year shown at the top</li>
        <li>Pinch-zoom works</li>
      </ul>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-white px-4 py-8 pb-24 md:pb-8">
      <div className="mx-auto max-w-6xl text-sm text-ink/70">
        <a
          href="https://accellionx.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-ink underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
        >
          Built by AccellionX
        </a>
      </div>
    </footer>
  );
}
