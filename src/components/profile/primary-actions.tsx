import { Globe, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import type { LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { displayPhone, telHref } from "@/lib/phone";
import type { GeoPoint } from "@/lib/schemas/common";

/**
 * The header's call to action. Calling is the one filled button and shows
 * the number itself; directions and the website are outlined beside it.
 */
export function PrimaryActions({
  phone,
  geo,
  website,
  language,
}: {
  phone?: string;
  geo?: GeoPoint;
  website?: string;
  language: LanguageCode;
}) {
  if (!phone && !geo && !website) return null;
  return (
    <>
      {phone ? (
        <Button asChild size="lg">
          <a href={telHref(phone)} data-track="call_click">
            <Phone aria-hidden="true" />
            {t("contact_call", language)}{" "}
            <span className="tabular-nums">{displayPhone(phone)}</span>
          </a>
        </Button>
      ) : null}
      {geo ? (
        <Button asChild variant="outline" size="lg">
          <a
            href={googleMapsDirectionsUrl(geo)}
            data-track="directions_click"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation aria-hidden="true" />
            {t("contact_directions", language)}
          </a>
        </Button>
      ) : null}
      {website ? (
        <Button asChild variant="outline" size="lg">
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            data-track="website_click"
          >
            <Globe aria-hidden="true" />
            {t("contact_website", language)}
          </a>
        </Button>
      ) : null}
    </>
  );
}
