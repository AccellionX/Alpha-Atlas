import MapExplorer from "@/components/MapExplorer";
import {
  ConceptBanner,
  DashboardGrid,
  KeyFinding,
  Methodology,
  PageIntro,
  SiteFooter,
  SiteHeader,
  WhatChanged,
  WhatDataShows,
} from "@/components/PageSections";

export default function HomePage() {
  return (
    <>
      <ConceptBanner />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-8 pt-3 md:pb-8 md:pt-10">
        {/* Compact intro so map lands in first viewport on mobile */}
        <div className="space-y-2.5 md:space-y-6">
          <PageIntro />
          <KeyFinding />
        </div>

        <div className="mt-3 md:mt-8">
          <MapExplorer />
        </div>

        <div className="mt-14 space-y-14 md:mt-20 md:space-y-20">
          <WhatDataShows />
          <Methodology />
          <DashboardGrid />
          <WhatChanged />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
