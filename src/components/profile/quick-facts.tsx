import type { ReactNode } from "react";

export interface QuickFact {
  label: string;
  value: ReactNode;
}

/**
 * The handful of facts people check before anything else (languages, NHS or
 * private, registration), as one compact strip under the profile header.
 * Facts without a value are simply not passed in, so the strip never shows
 * an empty cell.
 */
export function QuickFacts({ facts }: { facts: readonly QuickFact[] }) {
  if (facts.length === 0) return null;
  return (
    <dl className="border-border bg-card mt-6 grid grid-cols-2 overflow-hidden rounded-lg border sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="border-border -mt-px -ml-px min-w-0 border-t border-l px-4 py-3"
        >
          <dt className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {fact.label}
          </dt>
          <dd className="mt-0.5 text-sm font-medium break-words">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
