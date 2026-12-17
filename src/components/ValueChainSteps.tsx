"use client";

import type { ValueChain } from "@/lib/types";

const STEPS: {
  chain: ValueChain;
  title: string;
  body: string;
}[] = [
  {
    chain: "Basic Chemicals",
    title: "Basic Chemicals",
    body: "Fossil fuels are cracked into monomers such as ethylene and propylene.",
  },
  {
    chain: "Intermediates",
    title: "Intermediates",
    body: "Monomers are polymerised using a catalyst.",
  },
  {
    chain: "Plastics",
    title: "Plastics",
    body: "Polymers are processed into resins.",
  },
];

interface ValueChainStepsProps {
  active: string;
  onSelect: (chain: ValueChain | "") => void;
}

export default function ValueChainSteps({
  active,
  onSelect,
}: ValueChainStepsProps) {
  return (
    <section aria-labelledby="value-chain-heading" className="space-y-4">
      <div>
        <h2
          id="value-chain-heading"
          className="scroll-mt-24 font-heading text-2xl font-semibold text-ink md:scroll-mt-0 md:text-3xl"
        >
          From fossil fuel to packaging
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink/75 md:text-base">
          Tap a step to filter the map by value chain.
        </p>
      </div>
      <ol className="grid gap-3 md:grid-cols-3">
        {STEPS.map((step, index) => {
          const isActive = active === step.chain;
          return (
            <li key={step.chain} className="relative">
              <button
                type="button"
                onClick={() => onSelect(isActive ? "" : step.chain)}
                aria-pressed={isActive}
                className={`flex min-h-[120px] w-full flex-col items-start gap-2 border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green ${
                  isActive
                    ? "border-green bg-green/10"
                    : "border-ink/15 bg-white hover:border-ink/30"
                }`}
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-ink/55">
                  Step {index + 1}
                </span>
                <span className="font-heading text-lg font-semibold text-ink">
                  {step.title}
                </span>
                <span className="text-sm leading-relaxed text-ink/80">
                  {step.body}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <span
                  className="pointer-events-none absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-ink/35 md:block"
                  aria-hidden
                >
                  →
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
