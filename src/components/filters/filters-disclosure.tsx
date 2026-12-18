"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";

/**
 * Query params that are real filters. Anything else (sort, page, ...) must
 * not count towards the "active filters" badge.
 */
export const FILTER_PARAM_KEYS = [
  "speciality",
  "nhs",
  "lang",
  "insurance",
  "turkish",
  "city",
] as const;

export function countActiveFilters(searchParams: {
  get(name: string): string | null;
}): number {
  return FILTER_PARAM_KEYS.filter((key) => {
    const value = searchParams.get(key);
    return value !== null && value !== "" && value !== "all";
  }).length;
}

export interface ActiveFilterChip {
  key: string;
  label: string;
}

/** Small dismissible chips, one per active filter. */
export function ActiveFilterChips({
  chips,
  onRemove,
  language = DEFAULT_LANGUAGE,
}: {
  chips: ActiveFilterChip[];
  onRemove: (key: string) => void;
  language?: LanguageCode;
}) {
  if (chips.length === 0) return null;
  return (
    <ul
      aria-label={t("filter_active", language)}
      className="mt-3 flex flex-wrap gap-2"
    >
      {chips.map((chip) => (
        <li key={chip.key}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="h-7 gap-1 rounded-full px-2.5 text-xs"
            aria-label={`${t("filter_remove", language)}: ${chip.label}`}
            onClick={() => onRemove(chip.key)}
          >
            {chip.label}
            <X className="size-3" aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Collapses the (fairly wide) filter bar behind a toggle so the page opens
 * on just the results. Starts open when the URL already carries filter
 * params (e.g. a shared/bookmarked filtered link) so state isn't hidden
 * from the user who navigated straight to it.
 */
export function FiltersDisclosure({
  children,
  language = DEFAULT_LANGUAGE,
}: {
  children: React.ReactNode;
  language?: LanguageCode;
}) {
  const searchParams = useSearchParams();
  const activeCount = countActiveFilters(searchParams);
  const [open, setOpen] = useState(() => activeCount > 0);

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="gap-2"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {t("filters", language)}
        {activeCount > 0 && (
          <Badge variant="secondary" className="px-1.5">
            {activeCount}
          </Badge>
        )}
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </Button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
