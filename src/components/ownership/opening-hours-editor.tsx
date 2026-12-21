"use client";

import { useState } from "react";
import { WEEKDAYS } from "@/lib/owner-edit";
import type { OpeningHoursEntry, Weekday } from "@/lib/schemas/common";

interface DayState {
  open: boolean;
  opens: string;
  closes: string;
}

const DAY_LABELS: Record<Weekday, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

const TIME_INPUT_CLASS =
  "border-input bg-background focus-visible:ring-ring/50 h-10 rounded-lg border px-2 text-sm tabular-nums focus-visible:ring-3 focus-visible:outline-none disabled:opacity-40";

/**
 * A week of opening hours as plain form fields (`hoursEnabled`, then
 * `open-`, `opens-` and `closes-` per day), read back by
 * parseOpeningHours in lib/owner-edit.ts.
 */
export function OpeningHoursEditor({
  initial,
}: {
  initial: readonly OpeningHoursEntry[];
}) {
  const [enabled, setEnabled] = useState(initial.length > 0);
  const [days, setDays] = useState<Record<Weekday, DayState>>(() => {
    const byDay = new Map(initial.map((entry) => [entry.day, entry]));
    return Object.fromEntries(
      WEEKDAYS.map((day) => {
        const entry = byDay.get(day);
        // A week being filled in for the first time starts as Mon–Fri 9–5.
        const open = entry
          ? !entry.closed && !!entry.opens && !!entry.closes
          : initial.length === 0 && day !== "saturday" && day !== "sunday";
        return [
          day,
          {
            open,
            opens: entry?.opens ?? "09:00",
            closes: entry?.closes ?? "17:00",
          },
        ];
      }),
    ) as Record<Weekday, DayState>;
  });

  const update = (day: Weekday, change: Partial<DayState>) =>
    setDays((current) => ({
      ...current,
      [day]: { ...current[day], ...change },
    }));

  return (
    <fieldset>
      <legend className="sr-only">Opening hours</legend>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="hoursEnabled"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="accent-primary size-4"
        />
        Show opening hours on the listing
      </label>

      {enabled ? (
        <ul className="border-border divide-border mt-2 divide-y rounded-lg border">
          {WEEKDAYS.map((day) => {
            const state = days[day];
            return (
              <li
                key={day}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2"
              >
                <label className="flex min-h-10 w-32 cursor-pointer items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    name={`open-${day}`}
                    checked={state.open}
                    onChange={(event) =>
                      update(day, { open: event.target.checked })
                    }
                    className="accent-primary size-4"
                  />
                  {DAY_LABELS[day]}
                </label>
                {state.open ? (
                  <span className="flex items-center gap-2 text-sm">
                    <input
                      type="time"
                      name={`opens-${day}`}
                      value={state.opens}
                      onChange={(event) =>
                        update(day, { opens: event.target.value })
                      }
                      aria-label={`${DAY_LABELS[day]} opens`}
                      required
                      className={TIME_INPUT_CLASS}
                    />
                    <span className="text-muted-foreground">to</span>
                    <input
                      type="time"
                      name={`closes-${day}`}
                      value={state.closes}
                      onChange={(event) =>
                        update(day, { closes: event.target.value })
                      }
                      aria-label={`${DAY_LABELS[day]} closes`}
                      required
                      className={TIME_INPUT_CLASS}
                    />
                  </span>
                ) : (
                  <span className="text-muted-foreground text-sm">Closed</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </fieldset>
  );
}
