"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FilterCombobox } from "@/components/filters/filter-combobox";
import { LANGUAGE_LABELS, type LanguageCode } from "@/lib/constants/languages";
import { NHS_STATUS_LABELS, type NhsStatus } from "@/lib/constants/categories";
import {
  DEFAULT_LANGUAGE,
  type LanguageCode as UiLanguage,
} from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import {
  ActiveFilterChips,
  FILTER_PARAM_KEYS,
  type ActiveFilterChip,
} from "@/components/filters/filters-disclosure";
import { cn } from "@/lib/utils";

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
  /** Cities that have at least one entry; omit to hide the city filter. */
  cityOptions?: string[];
  /** `sidebar` stacks every field in one column for the desktop filter panel. */
  layout?: "bar" | "sidebar";
  /** Keeps field ids unique when the panel is rendered twice (sidebar + mobile sheet). */
  idPrefix?: string;
  /** UI language for filter labels; defaults to English. */
  language?: UiLanguage;
}

const ALL_VALUE = "all";

export function DirectoryFilters({
  specialityOptions,
  insuranceOptions,
  languageOptions,
  sortOptions,
  cityOptions,
  layout = "bar",
  idPrefix = "filter",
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

  const hasActiveFilters = FILTER_PARAM_KEYS.some((key) => {
    const value = searchParams.get(key);
    return value !== null && value !== "" && value !== ALL_VALUE;
  });

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of FILTER_PARAM_KEYS) params.delete(key);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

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
  const city = searchParams.get("city");
  if (city && city !== ALL_VALUE) {
    chips.push({ key: "city", label: city });
  }

  const field = "flex min-w-0 flex-col gap-1.5";

  return (
    <div>
      <div
        className={cn(
          "border-border bg-card grid grid-cols-1 gap-3 rounded-lg border p-4",
          layout === "bar" &&
            "sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] lg:items-end",
        )}
      >
        {cityOptions && cityOptions.length > 1 ? (
          <div className={field}>
            <Label htmlFor={`${idPrefix}-city`}>
              {t("filter_city", language)}
            </Label>
            <FilterCombobox
              id={`${idPrefix}-city`}
              language={language}
              value={searchParams.get("city") ?? ALL_VALUE}
              onValueChange={(value) => updateParam("city", value)}
              allValue={ALL_VALUE}
              allLabel={t("filter_all_cities", language)}
              options={cityOptions.map((option) => ({
                value: option,
                label: option,
              }))}
            />
          </div>
        ) : null}

        {specialityOptions && specialityOptions.length > 0 ? (
          <div className={field}>
            <Label htmlFor={`${idPrefix}-speciality`}>
              {t("filter_speciality", language)}
            </Label>
            <FilterCombobox
              id={`${idPrefix}-speciality`}
              language={language}
              value={searchParams.get("speciality") ?? ALL_VALUE}
              onValueChange={(value) => updateParam("speciality", value)}
              allValue={ALL_VALUE}
              allLabel={t("filter_all_specialities", language)}
              options={specialityOptions.map((option) => ({
                value: option.slug,
                label: option.name,
              }))}
            />
          </div>
        ) : null}

        <div className={field}>
          <Label htmlFor={`${idPrefix}-nhs`}>
            {t("filter_nhs_private", language)}
          </Label>
          <FilterCombobox
            id={`${idPrefix}-nhs`}
            language={language}
            value={searchParams.get("nhs") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("nhs", value)}
            allValue={ALL_VALUE}
            allLabel={t("filter_all", language)}
            options={(Object.keys(NHS_STATUS_LABELS) as NhsStatus[]).map(
              (value) => ({ value, label: t(nhsKey(value), language) }),
            )}
          />
        </div>

        <div className={field}>
          <Label htmlFor={`${idPrefix}-language`}>
            {t("filter_language", language)}
          </Label>
          <FilterCombobox
            id={`${idPrefix}-language`}
            language={language}
            value={searchParams.get("lang") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("lang", value)}
            allValue={ALL_VALUE}
            allLabel={t("filter_any_language", language)}
            options={languageOptions.map((code) => ({
              value: code,
              label: LANGUAGE_LABELS[code],
            }))}
          />
        </div>

        <div className={field}>
          <Label htmlFor={`${idPrefix}-insurance`}>
            {t("filter_insurance", language)}
          </Label>
          <FilterCombobox
            id={`${idPrefix}-insurance`}
            language={language}
            value={searchParams.get("insurance") ?? ALL_VALUE}
            onValueChange={(value) => updateParam("insurance", value)}
            allValue={ALL_VALUE}
            allLabel={t("filter_any_insurance", language)}
            options={insuranceOptions.map((option) => ({
              value: option.slug,
              label: option.name,
            }))}
          />
        </div>

        {sortOptions && sortOptions.length > 0 ? (
          <div className={field}>
            <Label htmlFor={`${idPrefix}-sort`}>
              {t("filter_sort_by", language)}
            </Label>
            <FilterCombobox
              id={`${idPrefix}-sort`}
              language={language}
              value={searchParams.get("sort") ?? ALL_VALUE}
              onValueChange={(value) => updateParam("sort", value)}
              allValue={ALL_VALUE}
              allLabel={t("filter_default_order", language)}
              options={sortOptions.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />
          </div>
        ) : null}

        <div
          className={cn(
            "flex h-9 items-center gap-2",
            layout === "bar" && "sm:col-span-2 lg:col-span-1",
          )}
        >
          <Checkbox
            id={`${idPrefix}-turkish`}
            checked={searchParams.get("turkish") === "1"}
            onCheckedChange={(checked) => toggleTurkish(checked === true)}
          />
          <Label htmlFor={`${idPrefix}-turkish`} className="font-normal">
            {t("filter_turkish_only", language)}
          </Label>
        </div>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "w-full",
              layout === "bar" && "sm:col-span-2 lg:col-span-1 lg:w-auto",
            )}
            onClick={clearFilters}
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
