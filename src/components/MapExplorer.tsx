"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sampleFacilities } from "@/data/sample-facilities";
import type { FilterState, ValueChain } from "@/lib/types";
import { CHEMICALS, CHEMICAL_COLORS, EMPTY_FILTERS } from "@/lib/types";
import {
  countActiveFilters,
  filterFacilities,
  getActiveTags,
} from "@/lib/filters";
import PlasticsMap from "@/components/PlasticsMap";
import FilterControls from "@/components/FilterControls";
import FacilityDetails from "@/components/FacilityDetails";
import FacilityTable from "@/components/FacilityTable";
import ValueChainSteps from "@/components/ValueChainSteps";

export default function MapExplorer() {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [showMore, setShowMore] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"map" | "table">("map");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gulfZoom, setGulfZoom] = useState(0);
  const [fitSignal, setFitSignal] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const filtered = useMemo(
    () => filterFacilities(sampleFacilities, filters),
    [filters],
  );

  const activeCount = countActiveFilters(filters);
  const tags = getActiveTags(filters);
  const selected = filtered.find((f) => f.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId && !filtered.some((f) => f.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filtered, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    // Defer so the panel is in the DOM
    requestAnimationFrame(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }, [selectedId]);

  useEffect(() => {
    if (!sheetOpen) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [sheetOpen]);

  const bumpFit = () => setFitSignal((n) => n + 1);

  const setFilter = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    // Fit the map to matching dots when a filter changes (avoids a stale wrong zoom)
    bumpFit();
  };

  const resetAll = () => {
    setFilters(EMPTY_FILTERS);
    bumpFit();
  };

  const removeTag = (key: keyof FilterState) => {
    setFilters((prev) => ({ ...prev, [key]: "" }));
    bumpFit();
  };

  const onValueChainStep = (chain: ValueChain | "") => {
    setFilters((prev) => ({ ...prev, valueChain: chain }));
    bumpFit();
  };

  const toggleChemicalChip = (chemical: string) => {
    setFilters((prev) => ({
      ...prev,
      chemical: prev.chemical === chemical ? "" : chemical,
    }));
    bumpFit();
  };

  const filterPanel = (
    <div className="space-y-4">
      <FilterControls
        facilities={sampleFacilities}
        filters={filters}
        onChange={setFilter}
        showMore={showMore}
      />
      <button
        type="button"
        onClick={() => setShowMore((v) => !v)}
        className="min-h-11 text-sm font-medium text-navy underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
        aria-expanded={showMore}
      >
        {showMore ? "Hide more filters" : "More filters"}
      </button>
    </div>
  );

  return (
    <>
      <section
        aria-labelledby="map-heading"
        className="space-y-2.5 pb-20 md:space-y-4 md:pb-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="map-heading" className="sr-only">
              Interactive facility map
            </h2>
            <p className="text-xs text-ink/70 md:text-sm" aria-live="polite">
              Showing{" "}
              <span className="font-semibold text-ink">{filtered.length}</span>{" "}
              of {sampleFacilities.length} sample facilities
            </p>
          </div>
          <div className="hidden flex-wrap gap-2 md:flex">
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === "map" ? "table" : "map"))}
              className="min-h-11 rounded border border-ink/20 bg-white px-4 text-sm font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
              aria-pressed={viewMode === "table"}
            >
              {viewMode === "map" ? "View as table" : "View as map"}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("map");
                setGulfZoom((n) => n + 1);
              }}
              className="min-h-11 rounded border border-ink/20 bg-white px-4 text-sm font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              Zoom to Gulf Coast
            </button>
          </div>
        </div>

        {/* Chemical chips */}
        <div
          className="flex flex-wrap gap-1.5 md:gap-2"
          role="group"
          aria-label="Filter by chemical"
        >
          {CHEMICALS.map((chem) => {
            const active = filters.chemical === chem;
            return (
              <button
                key={chem}
                type="button"
                onClick={() => toggleChemicalChip(chem)}
                aria-pressed={active}
                className={`inline-flex min-h-11 items-center gap-1.5 border px-2.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green md:gap-2 md:px-3 md:text-sm ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-ink/20 bg-white text-ink hover:border-ink/40"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CHEMICAL_COLORS[chem] }}
                  aria-hidden
                />
                {chem}
              </button>
            );
          })}
        </div>

        {/* Active tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {tags.map((tag) => (
              <button
                key={tag.key}
                type="button"
                onClick={() => removeTag(tag.key)}
                className="inline-flex min-h-11 items-center gap-2 border border-ink/20 bg-cream px-3 text-xs text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                aria-label={`Remove ${tag.label} filter ${tag.value}`}
              >
                <span className="font-medium">{tag.label}:</span> {tag.value}
                <span aria-hidden>×</span>
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="min-h-11 px-2 text-xs font-medium text-navy underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              Reset all
            </button>
          </div>
        )}

        {/* Desktop filters only (avoid duplicate IDs with the mobile sheet) */}
        {isDesktop && filterPanel}

        {viewMode === "map" ? (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div
                className="flex min-h-[280px] flex-col items-center justify-center gap-3 border border-ink/15 bg-cream px-6 text-center"
                role="status"
              >
                <p className="font-heading text-lg font-semibold text-ink">
                  No facilities match
                </p>
                <p className="max-w-sm text-sm text-ink/75">
                  Nothing in the sample set fits these filters. Clear a tag or
                  reset all to see points again.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="min-h-11 rounded bg-ink px-4 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5 md:hidden">
                  <button
                    type="button"
                    onClick={() => setGulfZoom((n) => n + 1)}
                    className="min-h-11 border border-ink/20 bg-white/95 px-3 text-xs font-medium text-ink shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                  >
                    Zoom to Gulf Coast
                  </button>
                </div>
                <PlasticsMap
                  facilities={filtered}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  zoomToGulf={gulfZoom}
                  fitSignal={fitSignal}
                />
              </div>
            )}
            {selected && (
              <div ref={detailsRef}>
                <FacilityDetails
                  facility={selected}
                  onClose={() => setSelectedId(null)}
                />
              </div>
            )}
          </div>
        ) : (
          <FacilityTable
            facilities={filtered}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
            }}
          />
        )}
      </section>

      {/* Gap + bottom pad so the fixed Filters bar does not cover the next heading */}
      <div className="mt-6 pb-36 md:mt-12 md:pb-0">
        <ValueChainSteps
          active={filters.valueChain}
          onSelect={onValueChainStep}
        />
      </div>

      {/* Mobile sticky bar — in-flow twin reserves the same height in the scroll layout */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 p-2 md:hidden">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === "map" ? "table" : "map"))}
            className="min-h-12 flex-1 border border-ink/20 bg-white text-sm font-medium text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            aria-pressed={viewMode === "table"}
          >
            {viewMode === "map" ? "View as table" : "View as map"}
          </button>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex min-h-12 flex-[1.4] items-center justify-center gap-2 bg-ink text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
          >
            Filters
            {activeCount > 0 && (
              <span className="inline-flex min-h-6 min-w-6 items-center justify-center bg-green px-1.5 text-xs text-white">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Bottom sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close filters"
            onClick={() => setSheetOpen(false)}
          />
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Facility filters"
            className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-lg bg-white p-4 shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-heading text-lg font-semibold text-ink">
                Filters
              </h3>
              <div className="flex gap-2">
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="min-h-11 px-2 text-sm font-medium text-navy underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                  >
                    Reset all
                  </button>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="min-h-11 rounded border border-ink/20 px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                >
                  Done
                </button>
              </div>
            </div>
            <p className="mb-3 text-sm text-ink/70" aria-live="polite">
              {filtered.length} results
            </p>
            {!isDesktop && filterPanel}
          </div>
        </div>
      )}
    </>
  );
}
