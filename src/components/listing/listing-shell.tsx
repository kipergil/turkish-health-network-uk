import type { ReactNode } from "react";
import { FiltersDisclosure } from "@/components/filters/filters-disclosure";
import {
  PageBreadcrumbs,
  type Crumb,
} from "@/components/shared/page-breadcrumbs";
import type { LanguageCode } from "@/lib/i18n/languages";

/**
 * The frame every directory listing shares: heading and intro, optional
 * quick links, then filters beside the results. From the `lg` breakpoint
 * the filters stay open in a left-hand panel; below it they fold behind a
 * button so results start near the top of a phone screen. The two filter
 * instances are the same component given different field-id prefixes.
 */
export function ListingShell({
  breadcrumbs,
  heading,
  intro,
  quickLinks,
  sidebarFilters,
  sheetFilters,
  language,
  footer,
  children,
}: {
  breadcrumbs: Crumb[];
  heading: string;
  intro: ReactNode;
  quickLinks?: ReactNode;
  sidebarFilters: ReactNode;
  sheetFilters: ReactNode;
  language: LanguageCode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={breadcrumbs} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        {heading}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">{intro}</p>

      {quickLinks ? <div className="mt-5">{quickLinks}</div> : null}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <aside
          aria-label="Filters"
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
        >
          {sidebarFilters}
        </aside>
        <div className="min-w-0">
          <div className="mb-4 lg:hidden">
            <FiltersDisclosure language={language}>
              {sheetFilters}
            </FiltersDisclosure>
          </div>
          {children}
        </div>
      </div>

      {footer ? <div className="mt-12 space-y-10">{footer}</div> : null}
    </div>
  );
}
