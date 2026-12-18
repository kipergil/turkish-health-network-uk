"use client";

import { useState } from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { cn } from "@/lib/utils";

export interface FilterComboboxOption {
  value: string;
  label: string;
}

/**
 * A searchable replacement for the plain Select on filter bars.
 *
 * - The trigger spans its whole grid cell (the line on mobile) and the list
 *   is exactly as wide as the trigger.
 * - The list scrolls inside the viewport: its max height follows the space
 *   Radix reports as available, it keeps its own scroll (`overscroll-contain`)
 *   so the page behind doesn't move, and a thin scrollbar stays visible.
 * - On touch devices the search box is not auto-focused, so opening the list
 *   doesn't pop the keyboard over it; tap the box to search. The input is
 *   16px on mobile to stop iOS zooming in.
 *
 * `allValue` is the sentinel the existing filter code uses for "no filter";
 * the "all" row is always shown first and is not removed by searching for
 * something that matches other rows.
 */
export function FilterCombobox({
  id,
  value,
  onValueChange,
  options,
  allValue,
  allLabel,
  language = DEFAULT_LANGUAGE,
  className,
}: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  options: FilterComboboxOption[];
  allValue: string;
  allLabel: string;
  language?: LanguageCode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const allRow: FilterComboboxOption = { value: allValue, label: allLabel };
  const rows: FilterComboboxOption[] = [allRow, ...options];
  const selected = rows.find((row) => row.value === value) ?? allRow;
  const isAll = selected.value === allValue;

  function choose(next: string) {
    onValueChange(next);
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          size="sm"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          className={cn(
            "w-full min-w-0 justify-between gap-2 font-normal",
            isAll && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">{selected.label}</span>
          <ChevronsUpDown
            className="text-muted-foreground size-4 shrink-0"
            aria-hidden="true"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="w-(--radix-popover-trigger-width) min-w-56 gap-0 p-0"
        onOpenAutoFocus={(event) => {
          if (window.matchMedia("(pointer: coarse)").matches) {
            event.preventDefault();
          }
        }}
      >
        <CommandPrimitive
          loop
          className="flex w-full flex-col overflow-hidden rounded-lg"
        >
          <div className="border-border flex items-center gap-2 border-b px-3">
            <Search
              className="text-muted-foreground size-4 shrink-0"
              aria-hidden="true"
            />
            <CommandPrimitive.Input
              value={search}
              onValueChange={setSearch}
              placeholder={t("filter_search", language)}
              aria-label={t("filter_search", language)}
              className="placeholder:text-muted-foreground h-11 w-full bg-transparent text-base outline-none sm:h-10 sm:text-sm"
            />
          </div>
          <CommandPrimitive.List className="max-h-[min(20rem,calc(var(--radix-popover-content-available-height,20rem)-3rem))] touch-pan-y [scrollbar-width:thin] overflow-x-hidden overflow-y-auto overscroll-contain p-1">
            <CommandPrimitive.Empty className="text-muted-foreground py-6 text-center text-sm">
              {t("filter_no_results", language)}
            </CommandPrimitive.Empty>
            {rows.map((row) => {
              const isSelected = row.value === selected.value;
              return (
                <CommandPrimitive.Item
                  key={row.value}
                  value={row.label}
                  keywords={[row.value]}
                  onSelect={() => choose(row.value)}
                  className="data-[selected=true]:bg-muted data-[selected=true]:text-foreground flex min-h-10 cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm select-none pointer-coarse:min-h-11"
                >
                  <span className="min-w-0 flex-1 wrap-break-word">
                    {row.label}
                  </span>
                  <Check
                    className={cn(
                      "text-primary size-4 shrink-0",
                      isSelected ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden="true"
                  />
                </CommandPrimitive.Item>
              );
            })}
          </CommandPrimitive.List>
        </CommandPrimitive>
      </PopoverContent>
    </Popover>
  );
}
