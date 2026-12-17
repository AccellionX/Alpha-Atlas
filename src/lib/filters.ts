import type { Facility, FilterState } from "@/lib/types";
import { EMPTY_FILTERS } from "@/lib/types";

export function filterFacilities(
  facilities: Facility[],
  filters: FilterState,
): Facility[] {
  return facilities.filter((f) => {
    if (filters.state && f.state !== filters.state) return false;
    if (filters.chemical && f.chemical !== filters.chemical) return false;
    if (filters.valueChain && f.valueChain !== filters.valueChain) return false;
    if (filters.company && f.company !== filters.company) return false;
    if (filters.city && f.city !== filters.city) return false;
    if (filters.chemicalType && f.chemicalType !== filters.chemicalType)
      return false;
    if (filters.companyTicker && f.companyTicker !== filters.companyTicker)
      return false;
    if (filters.marketSector && f.marketSector !== filters.marketSector)
      return false;
    return true;
  });
}

export function countActiveFilters(filters: FilterState): number {
  return (Object.keys(EMPTY_FILTERS) as (keyof FilterState)[]).filter(
    (key) => Boolean(filters[key]),
  ).length;
}

export function uniqueSorted(
  facilities: Facility[],
  key: keyof Facility,
): string[] {
  return Array.from(new Set(facilities.map((f) => String(f[key])))).sort(
    (a, b) => a.localeCompare(b),
  );
}

export type ActiveTag = { key: keyof FilterState; label: string; value: string };

const FILTER_LABELS: Record<keyof FilterState, string> = {
  state: "State",
  chemical: "Chemical",
  valueChain: "Value Chain",
  company: "Company",
  city: "City",
  chemicalType: "Chemical Type",
  companyTicker: "Company Ticker",
  marketSector: "Market Sector",
};

export function getActiveTags(filters: FilterState): ActiveTag[] {
  return (Object.keys(EMPTY_FILTERS) as (keyof FilterState)[])
    .filter((key) => Boolean(filters[key]))
    .map((key) => ({
      key,
      label: FILTER_LABELS[key],
      value: filters[key],
    }));
}
