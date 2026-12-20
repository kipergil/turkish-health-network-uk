"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";

/**
 * Sort order for a listing, shown next to the result count rather than
 * inside the filter panel: sorting reorders what is already on screen, it
 * does not narrow it, so it belongs with the results.
 */
export function SortSelect({
  options,
  language = DEFAULT_LANGUAGE,
}: {
  options: { value: string; label: string }[];
  language?: LanguageCode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("sort", value);
    else params.delete("sort");
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  };

  return (
    <label className="text-muted-foreground flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap">{t("filter_sort_by", language)}</span>
      <select
        value={searchParams.get("sort") ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="border-input bg-background text-foreground focus-visible:ring-ring/50 h-9 max-w-44 rounded-md border px-2 text-sm focus-visible:ring-3 focus-visible:outline-none pointer-coarse:h-10"
      >
        <option value="">{t("filter_default_order", language)}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
