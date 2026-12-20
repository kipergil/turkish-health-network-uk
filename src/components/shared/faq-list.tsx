import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: ReactNode;
}

/**
 * Questions and answers as native `<details>` elements: they open without
 * any script, and the answers stay in the page's HTML where both readers
 * using find-in-page and search engines can see them.
 */
export function FaqList({
  id,
  heading,
  items,
}: {
  id: string;
  heading: string;
  items: readonly FaqItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold">
        {heading}
      </h2>
      <div className="border-border bg-card mt-3 divide-y rounded-lg border">
        {items.map((item) => (
          <details key={item.question} className="group px-4">
            <summary className="focus-visible:ring-ring/50 flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-sm py-3 font-medium focus-visible:ring-3 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              <h3 className="text-base font-medium">{item.question}</h3>
              <ChevronDown
                className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="text-muted-foreground max-w-prose pb-4 text-sm leading-relaxed">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
