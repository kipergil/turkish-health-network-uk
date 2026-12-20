import { ArrowRight, Globe, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { displayPhone, telHref } from "@/lib/phone";
import type { GeoPoint } from "@/lib/schemas/common";

/**
 * The foot of a directory card: the quickest way to act (call, or the
 * website when there is no phone) and a cue that the card opens a profile.
 *
 * The whole card is already one stretched link, so "View profile" is a
 * visual cue only (`aria-hidden`); the buttons sit above that link
 * (`relative z-10`) so they stay independently clickable.
 */
export function CardActions({
  phone,
  website,
  geo,
  language = DEFAULT_LANGUAGE,
}: {
  phone?: string;
  website?: string;
  geo?: GeoPoint;
  language?: LanguageCode;
}) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
      {phone ? (
        <>
          <Button asChild size="sm" className="relative z-10 sm:hidden">
            <a href={telHref(phone)}>
              <Phone aria-hidden="true" />
              {t("contact_call", language)}
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="relative z-10 hidden sm:inline-flex"
          >
            <a href={telHref(phone)}>
              <Phone aria-hidden="true" />
              {displayPhone(phone)}
            </a>
          </Button>
        </>
      ) : website ? (
        <Button asChild variant="outline" size="sm" className="relative z-10">
          <a href={website} target="_blank" rel="noopener noreferrer">
            <Globe aria-hidden="true" />
            {t("contact_website", language)}
          </a>
        </Button>
      ) : null}
      {geo ? (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="relative z-10 sm:hidden"
        >
          <a
            href={googleMapsDirectionsUrl(geo)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation aria-hidden="true" />
            {t("contact_directions", language)}
          </a>
        </Button>
      ) : null}
      <span
        aria-hidden="true"
        className="text-primary ml-auto inline-flex items-center gap-1 text-sm font-medium"
      >
        {t("card_view_profile", language)}
        <ArrowRight className="size-4" />
      </span>
    </div>
  );
}
