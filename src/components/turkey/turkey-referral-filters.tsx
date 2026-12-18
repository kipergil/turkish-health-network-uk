"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FilterCombobox } from "@/components/filters/filter-combobox";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import {
  ActiveFilterChips,
  type ActiveFilterChip,
} from "@/components/filters/filters-disclosure";

const ALL_VALUE = "all";

export function TurkeyReferralFilters({
  specialityOptions,
  cityOptions,
  language = DEFAULT_LANGUAGE,
}: {
  specialityOptions: string[];
  cityOptions: string[];
  /** UI language for filter labels; defaults to English. */
  language?: LanguageCode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const updateParam = useCallback(
    (key: string, value: string | undefined) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value || value === ALL_VALUE) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      const query = params.toString();
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, {
          scroll: false,
        });
      });
    },
    [pathname, router, searchParams],
  );

  const hasActiveFilters = searchParams.size > 0;

  const chips: ActiveFilterChip[] = [];
  for (const key of ["speciality", "city"]) {
    const value = searchParams.get(key);
    if (value && value !== ALL_VALUE) chips.push({ key, label: value });
  }

  return (
    <div>
      <div className="border-border bg-card grid grid-cols-1 gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] lg:items-end">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-turkey-speciality">
            {t("filter_speciality", language)}
          </Label>
          <FilterCombobox
            id="filter-turkey-speciality"
            language={language}
            value={searchParams.get("speciality") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("speciality", value)}
            allValue={ALL_VALUE}
            allLabel={t("filter_all_specialities", language)}
            options={specialityOptions.map((speciality) => ({
              value: speciality,
              label: speciality,
            }))}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-turkey-city">
            {t("filter_city", language)}
          </Label>
          <FilterCombobox
            id="filter-turkey-city"
            language={language}
            value={searchParams.get("city") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("city", value)}
            allValue={ALL_VALUE}
            allLabel={t("filter_all_cities", language)}
            options={cityOptions.map((city) => ({ value: city, label: city }))}
          />
        </div>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            className="w-full sm:col-span-2 lg:col-span-1 lg:w-auto"
            onClick={() => router.replace(pathname, { scroll: false })}
          >
            {t("filter_clear", language)}
          </Button>
        ) : null}
      </div>
      <ActiveFilterChips
        chips={chips}
        language={language}
        onRemove={(key) => updateParam(key, undefined)}
      />
    </div>
  );
}
