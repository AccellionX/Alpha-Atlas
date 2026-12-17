"use client";

import type { Facility } from "@/lib/types";
import { CHEMICAL_COLORS } from "@/lib/types";

interface FacilityTableProps {
  facilities: Facility[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function FacilityTable({
  facilities,
  selectedId,
  onSelect,
}: FacilityTableProps) {
  if (facilities.length === 0) {
    return (
      <p className="rounded border border-ink/15 bg-cream px-4 py-8 text-center text-sm text-ink/80">
        No facilities match these filters. Try clearing a filter or reset all.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded border border-ink/15">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">
          Sample plastics facilities matching current filters
        </caption>
        <thead className="bg-ink text-white">
          <tr>
            <th scope="col" className="px-3 py-3 font-medium">
              Facility
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Company
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Chemical
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Capacity (kt)
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Location
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Value Chain
            </th>
          </tr>
        </thead>
        <tbody>
          {facilities.map((f) => {
            const selected = f.id === selectedId;
            return (
              <tr
                key={f.id}
                className={`border-t border-ink/10 ${selected ? "bg-green/15" : "bg-white hover:bg-cream/80"}`}
              >
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onSelect(f.id)}
                    className="min-h-11 text-left font-medium text-ink underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                  >
                    {f.name}
                  </button>
                </td>
                <td className="px-3 py-3 text-ink/85">{f.company}</td>
                <td className="px-3 py-3">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CHEMICAL_COLORS[f.chemical] }}
                      aria-hidden
                    />
                    {f.chemical}
                  </span>
                </td>
                <td className="px-3 py-3 tabular-nums">{f.capacityKt}</td>
                <td className="px-3 py-3">
                  {f.city}, {f.state}
                </td>
                <td className="px-3 py-3">{f.valueChain}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
