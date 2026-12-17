"use client";

import type { Facility } from "@/lib/types";
import { CHEMICAL_COLORS } from "@/lib/types";

interface FacilityDetailsProps {
  facility: Facility;
  onClose: () => void;
}

export default function FacilityDetails({
  facility,
  onClose,
}: FacilityDetailsProps) {
  return (
    <aside
      className="rounded border border-ink/15 bg-white p-4 shadow-sm"
      aria-label="Facility details"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink/55">
            Sample facility
          </p>
          <h3 className="font-heading text-lg font-semibold text-ink">
            {facility.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-11 min-w-11 rounded border border-ink/20 px-3 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
          aria-label="Close facility details"
        >
          Close
        </button>
      </div>
      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-ink/55">Company</dt>
          <dd className="font-medium text-ink">{facility.company}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Ticker</dt>
          <dd className="font-medium text-ink">{facility.companyTicker}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Chemical</dt>
          <dd className="flex items-center gap-2 font-medium text-ink">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CHEMICAL_COLORS[facility.chemical] }}
              aria-hidden
            />
            {facility.chemical}
          </dd>
        </div>
        <div>
          <dt className="text-ink/55">Chemical type</dt>
          <dd className="font-medium text-ink">{facility.chemicalType}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Capacity</dt>
          <dd className="font-medium text-ink">
            {facility.capacityKt} kilotons
          </dd>
        </div>
        <div>
          <dt className="text-ink/55">Value chain</dt>
          <dd className="font-medium text-ink">{facility.valueChain}</dd>
        </div>
        <div>
          <dt className="text-ink/55">Location</dt>
          <dd className="font-medium text-ink">
            {facility.city}, {facility.state}
          </dd>
        </div>
        <div>
          <dt className="text-ink/55">Market sector</dt>
          <dd className="font-medium text-ink">{facility.marketSector}</dd>
        </div>
      </dl>
    </aside>
  );
}
