"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
      <div className="border-border bg-card grid grid-cols-2 gap-3 rounded-lg border p-4 sm:flex sm:flex-wrap sm:items-end">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-turkey-speciality">
            {t("filter_speciality", language)}
          </Label>
          <Select
            value={searchParams.get("speciality") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("speciality", value)}
          >
            <SelectTrigger
              id="filter-turkey-speciality"
              className="w-full sm:w-56"
            >
              <SelectValue
                placeholder={t("filter_all_specialities", language)}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>
                {t("filter_all_specialities", language)}
              </SelectItem>
              {specialityOptions.map((speciality) => (
                <SelectItem key={speciality} value={speciality}>
                  {speciality}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-turkey-city">
            {t("filter_city", language)}
          </Label>
          <Select
            value={searchParams.get("city") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("city", value)}
          >
            <SelectTrigger id="filter-turkey-city" className="w-full sm:w-44">
              <SelectValue placeholder={t("filter_all_cities", language)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>
                {t("filter_all_cities", language)}
              </SelectItem>
              {cityOptions.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            className="col-span-2 sm:col-span-1"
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
