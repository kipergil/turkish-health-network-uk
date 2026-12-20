import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { groupOpeningHours } from "@/lib/opening-hours";
import type { OpeningHoursEntry } from "@/lib/schemas/common";

/** Opening hours as readable text (not only a live "open now" dot). */
export function OpeningHoursTable({
  openingHours,
  language = DEFAULT_LANGUAGE,
}: {
  openingHours: readonly OpeningHoursEntry[];
  language?: LanguageCode;
}) {
  const rows = groupOpeningHours(openingHours, language);
  if (rows.length === 0) return null;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-sm tabular-nums">
      {rows.map((row) => (
        <div key={row.days} className="contents">
          <dt className="text-muted-foreground">{row.days}</dt>
          <dd>{row.hours ?? t("profile_closed", language)}</dd>
        </div>
      ))}
    </dl>
  );
}
