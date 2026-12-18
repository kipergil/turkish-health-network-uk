"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGE_LABELS, type LanguageCode } from "@/lib/constants/languages";
import { NHS_STATUS_LABELS, type NhsStatus } from "@/lib/constants/categories";
import {
  DEFAULT_LANGUAGE,
  type LanguageCode as UiLanguage,
} from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import {
  ActiveFilterChips,
  type ActiveFilterChip,
} from "@/components/filters/filters-disclosure";

export interface FilterOption {
  slug: string;
  name: string;
}

export interface SortOption {
  value: string;
  label: string;
}

export interface DirectoryFiltersProps {
  specialityOptions?: FilterOption[];
  insuranceOptions: FilterOption[];
  languageOptions: LanguageCode[];
  /** Omit to leave the listing in its default order — only provider listing pages pass this. */
  sortOptions?: SortOption[];
  /** UI language for filter labels; defaults to English. */
  language?: UiLanguage;
}

const ALL_VALUE = "all";

export function DirectoryFilters({
  specialityOptions,
  insuranceOptions,
  languageOptions,
  sortOptions,
  language = DEFAULT_LANGUAGE,
}: DirectoryFiltersProps) {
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

  const toggleTurkish = useCallback(
    (checked: boolean) => {
      updateParam("turkish", checked ? "1" : undefined);
    },
    [updateParam],
  );

  const hasActiveFilters = searchParams.size > 0;

  const nhsKey = (value: string) =>
    value === "nhs"
      ? "nhs_status_nhs"
      : value === "private"
        ? "nhs_status_private"
        : "nhs_status_both";

  const chips: ActiveFilterChip[] = [];
  const speciality = searchParams.get("speciality");
  if (speciality && speciality !== ALL_VALUE) {
    chips.push({
      key: "speciality",
      label:
        specialityOptions?.find((o) => o.slug === speciality)?.name ??
        speciality,
    });
  }
  const nhs = searchParams.get("nhs");
  if (nhs && nhs !== ALL_VALUE) {
    chips.push({
      key: "nhs",
      label: nhs in NHS_STATUS_LABELS ? t(nhsKey(nhs), language) : nhs,
    });
  }
  const lang = searchParams.get("lang");
  if (lang && lang !== ALL_VALUE) {
    chips.push({
      key: "lang",
      label: LANGUAGE_LABELS[lang as LanguageCode] ?? lang,
    });
  }
  const insurance = searchParams.get("insurance");
  if (insurance && insurance !== ALL_VALUE) {
    chips.push({
      key: "insurance",
      label:
        insuranceOptions.find((o) => o.slug === insurance)?.name ?? insurance,
    });
  }
  if (searchParams.get("turkish") === "1") {
    chips.push({ key: "turkish", label: t("filter_turkish_only", language) });
  }

  return (
    <div>
      <div className="border-border bg-card grid grid-cols-2 gap-3 rounded-lg border p-4 sm:flex sm:flex-wrap sm:items-end">
        {specialityOptions && specialityOptions.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filter-speciality">
              {t("filter_speciality", language)}
            </Label>
            <Select
              value={searchParams.get("speciality") ?? ALL_VALUE}
              onValueChange={(value) => updateParam("speciality", value)}
            >
              <SelectTrigger
                id="filter-speciality"
                className="w-full data-[size=default]:h-9 sm:w-44"
              >
                <SelectValue
                  placeholder={t("filter_all_specialities", language)}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>
                  {t("filter_all_specialities", language)}
                </SelectItem>
                {specialityOptions.map((option) => (
                  <SelectItem key={option.slug} value={option.slug}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-nhs">
            {t("filter_nhs_private", language)}
          </Label>
          <Select
            value={searchParams.get("nhs") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("nhs", value)}
          >
            <SelectTrigger
              id="filter-nhs"
              className="w-full data-[size=default]:h-9 sm:w-40"
            >
              <SelectValue placeholder={t("filter_all", language)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>
                {t("filter_all", language)}
              </SelectItem>
              {(Object.entries(NHS_STATUS_LABELS) as [NhsStatus, string][]).map(
                ([value]) => (
                  <SelectItem key={value} value={value}>
                    {t(nhsKey(value), language)}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-language">
            {t("filter_language", language)}
          </Label>
          <Select
            value={searchParams.get("lang") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("lang", value)}
          >
            <SelectTrigger
              id="filter-language"
              className="w-full data-[size=default]:h-9 sm:w-40"
            >
              <SelectValue placeholder={t("filter_any_language", language)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>
                {t("filter_any_language", language)}
              </SelectItem>
              {languageOptions.map((code) => (
                <SelectItem key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="filter-insurance">
            {t("filter_insurance", language)}
          </Label>
          <Select
            value={searchParams.get("insurance") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("insurance", value)}
          >
            <SelectTrigger
              id="filter-insurance"
              className="w-full data-[size=default]:h-9 sm:w-44"
            >
              <SelectValue placeholder={t("filter_any_insurance", language)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>
                {t("filter_any_insurance", language)}
              </SelectItem>
              {insuranceOptions.map((option) => (
                <SelectItem key={option.slug} value={option.slug}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {sortOptions && sortOptions.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="filter-sort">{t("filter_sort_by", language)}</Label>
            <Select
              value={searchParams.get("sort") ?? ALL_VALUE}
              onValueChange={(value) => updateParam("sort", value)}
            >
              <SelectTrigger
                id="filter-sort"
                className="w-full data-[size=default]:h-9 sm:w-44"
              >
                <SelectValue
                  placeholder={t("filter_default_order", language)}
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>
                  {t("filter_default_order", language)}
                </SelectItem>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="col-span-2 flex h-9 items-center gap-2 sm:col-span-1">
          <Checkbox
            id="filter-turkish"
            checked={searchParams.get("turkish") === "1"}
            onCheckedChange={(checked) => toggleTurkish(checked === true)}
          />
          <Label htmlFor="filter-turkish" className="font-normal">
            {t("filter_turkish_only", language)}
          </Label>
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
