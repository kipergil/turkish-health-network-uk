import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { OpenStatusIndicator } from "@/components/shared/open-status-indicator";
import { RatingSummary } from "@/components/shared/rating-summary";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import type { NhsStatus } from "@/lib/constants/categories";
import { LANGUAGE_LABELS, type LanguageCode } from "@/lib/constants/languages";
import { formatRelativeTime } from "@/lib/format-relative-time";
import type { LanguageCode as UiLanguageCode } from "@/lib/i18n/languages";
import { FlagIcon, hasFlagIcon } from "@/components/shared/flag-icon";
import { t } from "@/lib/i18n/messages";
import type { ReviewSummary } from "@/lib/data/reviews";
import type { OpeningHoursEntry } from "@/lib/schemas/common";

// Flag per language for the profile chip row (languages are shown on detail
// pages only, not on cards). English and Turkish are drawn by FlagIcon.
const LANGUAGE_FLAGS: Partial<Record<LanguageCode, string>> = {
  ar: "🇸🇦",
  el: "🇬🇷",
  bg: "🇧🇬",
  ro: "🇷🇴",
  pl: "🇵🇱",
  ur: "🇵🇰",
  so: "🇸🇴",
};

/**
 * The ONE place a profile's tags live: status chips, then languages
 * (flag + code, once), then a single muted meta line. All chips share
 * h-6 / text-xs / the Badge radius and a gap-1.5 rhythm.
 */
export function ProfileFacts({
  nhsStatus,
  turkishSpeaking,
  verified,
  languages,
  openingHours,
  metaParts,
  reviewSummary,
  updatedAt,
  registration,
  language,
}: {
  nhsStatus: NhsStatus;
  turkishSpeaking: boolean;
  verified: boolean;
  languages: readonly LanguageCode[];
  /** Organizations only: adds a live open/closed indicator to the status row. */
  openingHours?: readonly OpeningHoursEntry[];
  /** Joined with " · " (e.g. category, specialities). Empty entries dropped. */
  metaParts: readonly (string | undefined | null | false)[];
  reviewSummary: ReviewSummary | null;
  updatedAt: string;
  /** Registration line (regulator, number, link to the public register). */
  registration?: ReactNode;
  language: UiLanguageCode;
}) {
  const meta = metaParts.filter(Boolean).join(" · ");
  const languageNames = languages.map((code) => LANGUAGE_LABELS[code]);

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <NhsStatusBadge status={nhsStatus} language={language} />
        {turkishSpeaking ? <TurkishSpeakingBadge language={language} /> : null}
        {verified ? (
          <Badge variant="secondary">{t("verified", language)}</Badge>
        ) : null}
        {openingHours && openingHours.length > 0 ? (
          <span className="inline-flex h-6 items-center">
            <OpenStatusIndicator
              openingHours={openingHours}
              language={language}
            />
          </span>
        ) : null}
      </div>

      {languages.length > 0 ? (
        <ul
          className="flex flex-wrap items-center gap-1.5"
          aria-label={`Languages spoken: ${languageNames.join(", ")}`}
        >
          {languages.map((code) => (
            <li key={code}>
              <Badge
                variant="outline"
                className="gap-1"
                title={LANGUAGE_LABELS[code]}
              >
                {hasFlagIcon(code) ? (
                  <FlagIcon code={code} className="h-3 w-4" />
                ) : (
                  <span aria-hidden="true">{LANGUAGE_FLAGS[code]}</span>
                )}
                <span aria-hidden="true" className="uppercase">
                  {code}
                </span>
                <span className="sr-only">{LANGUAGE_LABELS[code]}</span>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {meta ? <span>{meta}</span> : null}
        {registration ? <span>{registration}</span> : null}
        {reviewSummary ? (
          <a href="#reviews" className="hover:underline">
            <RatingSummary summary={reviewSummary} language={language} />
          </a>
        ) : null}
        <span>
          {t("profile_updated", language)}{" "}
          {formatRelativeTime(updatedAt, language)}
        </span>
      </p>
    </div>
  );
}

/**
 * Photo (left) + title block. Actions sit in one wrapping button row under
 * the facts, so they never crowd the title.
 */
export function ProfileHeader({
  photo,
  title,
  subtitle,
  facts,
  primaryActions,
  actions,
}: {
  photo: ReactNode;
  title: string;
  /** One line saying what this is and where, e.g. "Turkish-speaking dentist in London N4". */
  subtitle?: string;
  facts: ReactNode;
  /** The main ways to act (call, directions); rendered above the utility actions. */
  primaryActions?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <header className="mt-4 flex flex-col items-start gap-5 sm:flex-row">
      {photo}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="text-muted-foreground mt-1 text-base sm:text-lg">
            {subtitle}
          </p>
        ) : null}
        {facts}
        {primaryActions ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {primaryActions}
          </div>
        ) : null}
        <div
          className={
            primaryActions
              ? "mt-2 flex flex-wrap items-center gap-2"
              : "mt-4 flex flex-wrap items-center gap-2"
          }
        >
          {actions}
        </div>
      </div>
    </header>
  );
}

export type ProfileDetailGroup = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Plain chip items. */
  items?: readonly string[];
  /** Custom content (e.g. accessibility badges), rendered instead of chips. */
  content?: ReactNode;
  /** Muted sentence under the chips. */
  note?: string | null;
};

/** One labelled "Details" card holding every grouped chip list. */
export function ProfileDetails({
  groups,
}: {
  groups: readonly (ProfileDetailGroup | null | false)[];
}) {
  const visible = groups.filter(
    (g): g is ProfileDetailGroup =>
      Boolean(g) &&
      ((g as ProfileDetailGroup).content != null ||
        ((g as ProfileDetailGroup).items?.length ?? 0) > 0),
  );
  if (visible.length === 0) return null;

  return (
    <section aria-labelledby="details-heading">
      <h2 id="details-heading" className="text-xl font-semibold">
        Details
      </h2>
      <Card className="mt-3">
        <CardContent className="space-y-5">
          {visible.map(({ id, label, icon: Icon, items, content, note }) => (
            <div key={id} aria-labelledby={`details-${id}`}>
              <h3
                id={`details-${id}`}
                className="text-muted-foreground flex items-center gap-1.5 text-sm font-medium"
              >
                <Icon className="text-primary size-4" aria-hidden="true" />
                {label}
              </h3>
              <div className="mt-2">
                {content ?? (
                  <ul className="flex flex-wrap gap-1.5">
                    {items?.map((item) => (
                      <li key={item}>
                        <Badge variant="outline">{item}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {note ? (
                <p className="text-muted-foreground mt-2 text-sm">{note}</p>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
