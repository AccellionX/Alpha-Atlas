"use client";

import type { Facility, FilterState } from "@/lib/types";
import { CHEMICALS } from "@/lib/types";
import { uniqueSorted } from "@/lib/filters";

interface FilterControlsProps {
  facilities: Facility[];
  filters: FilterState;
  onChange: (key: keyof FilterState, value: string) => void;
  showMore: boolean;
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-ink/70">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded border border-ink/20 bg-white px-3 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
      >
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function FilterControls({
  facilities,
  filters,
  onChange,
  showMore,
}: FilterControlsProps) {
  const states = uniqueSorted(facilities, "state");
  const companies = uniqueSorted(facilities, "company");
  const valueChains = uniqueSorted(facilities, "valueChain");
  const cities = uniqueSorted(facilities, "city");
  const chemicalTypes = uniqueSorted(facilities, "chemicalType");
  const tickers = uniqueSorted(facilities, "companyTicker");
  const sectors = uniqueSorted(facilities, "marketSector");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        <SelectField
          id="filter-state"
          label="State"
          value={filters.state}
          options={states}
          onChange={(v) => onChange("state", v)}
        />
        <SelectField
          id="filter-chemical"
          label="Chemical"
          value={filters.chemical}
          options={[...CHEMICALS]}
          onChange={(v) => onChange("chemical", v)}
        />
        <SelectField
          id="filter-value-chain"
          label="Value Chain"
          value={filters.valueChain}
          options={valueChains}
          onChange={(v) => onChange("valueChain", v)}
        />
        <SelectField
          id="filter-company"
          label="Company"
          value={filters.company}
          options={companies}
          onChange={(v) => onChange("company", v)}
        />
      </div>

      {showMore && (
        <div className="grid grid-cols-1 gap-3 border-t border-ink/10 pt-4 sm:grid-cols-2">
          <SelectField
            id="filter-city"
            label="City"
            value={filters.city}
            options={cities}
            onChange={(v) => onChange("city", v)}
          />
          <SelectField
            id="filter-chemical-type"
            label="Chemical Type"
            value={filters.chemicalType}
            options={chemicalTypes}
            onChange={(v) => onChange("chemicalType", v)}
          />
          <SelectField
            id="filter-ticker"
            label="Company Ticker"
            value={filters.companyTicker}
            options={tickers}
            onChange={(v) => onChange("companyTicker", v)}
          />
          <SelectField
            id="filter-sector"
            label="Market Sector"
            value={filters.marketSector}
            options={sectors}
            onChange={(v) => onChange("marketSector", v)}
          />
        </div>
      )}
    </div>
  );
}
