import type { LucideIcon } from "lucide-react";
import {
  AtSign,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OpenStatusIndicator } from "@/components/shared/open-status-indicator";
import { googleMapsDirectionsUrl, googleMapsPlaceUrl } from "@/lib/geo";
import type { LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { displayPhone, telHref } from "@/lib/phone";
import { googleSearchUrl } from "@/lib/search";
import type {
  ContactInfo,
  GeoPoint,
  OpeningHoursEntry,
} from "@/lib/schemas/common";

function SecondaryLink({
  href,
  icon: Icon,
  label,
  external = true,
  event,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
  /** Umami event counted when it is opened. */
  event: string;
}) {
  return (
    <li>
      <a
        href={href}
        data-track={event}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="hover:text-primary focus-visible:ring-ring/50 flex min-h-9 items-center gap-2 rounded-sm text-sm font-medium focus-visible:ring-3 focus-visible:outline-none"
      >
        <Icon
          className="text-muted-foreground size-4 shrink-0"
          aria-hidden="true"
        />
        <span className="min-w-0 truncate">{label}</span>
      </a>
    </li>
  );
}

/**
 * How to reach a provider or place. One primary action, calling, with the
 * number written out so it can be read, copied or dialled from another
 * phone; directions next; everything else as a quiet list underneath.
 */
export function ContactCard({
  contact,
  placeName,
  addressLines,
  location,
  openingHours = [],
  googleSearchQuery,
  language,
}: {
  contact: ContactInfo;
  /** Name of the place the address belongs to (a provider's clinic). */
  placeName?: string;
  addressLines?: readonly string[];
  location?: { geo: GeoPoint; placeQuery: string };
  openingHours?: readonly OpeningHoursEntry[];
  googleSearchQuery: string;
  language: LanguageCode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {t("profile_contact", language)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {contact.phone ? (
          <p className="text-lg font-semibold tabular-nums">
            <a
              href={telHref(contact.phone)}
              className="hover:underline"
              data-track="call_click"
            >
              {displayPhone(contact.phone)}
            </a>
          </p>
        ) : null}
        {addressLines && addressLines.length > 0 ? (
          <address className="text-muted-foreground text-sm not-italic">
            {placeName ? (
              <span className="text-foreground block font-medium">
                {placeName}
              </span>
            ) : null}
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        ) : null}
        <OpenStatusIndicator openingHours={openingHours} language={language} />
        <div className="flex flex-col gap-2">
          {contact.phone ? (
            <Button asChild>
              <a href={telHref(contact.phone)} data-track="call_click">
                <Phone aria-hidden="true" />
                {t("contact_call", language)}
              </a>
            </Button>
          ) : null}
          {location ? (
            <Button asChild variant="outline">
              <a
                href={googleMapsDirectionsUrl(location.geo)}
                data-track="directions_click"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation aria-hidden="true" />
                {t("get_directions", language)}
              </a>
            </Button>
          ) : null}
        </div>
        <ul className="border-t pt-2">
          {contact.website ? (
            <SecondaryLink
              href={contact.website}
              event="website_click"
              icon={Globe}
              label={t("contact_website", language)}
            />
          ) : null}
          {contact.email ? (
            <SecondaryLink
              href={`mailto:${contact.email}`}
              event="email_click"
              icon={Mail}
              label={contact.email}
              external={false}
            />
          ) : null}
          {contact.instagram ? (
            <SecondaryLink
              href={contact.instagram}
              event="instagram_click"
              icon={AtSign}
              label={t("contact_instagram", language)}
            />
          ) : null}
          {location ? (
            <SecondaryLink
              href={googleMapsPlaceUrl(location.placeQuery)}
              event="map_click"
              icon={MapPin}
              label={t("view_on_google_maps", language)}
            />
          ) : null}
          <SecondaryLink
            href={googleSearchUrl(googleSearchQuery)}
            event="google_search_click"
            icon={Search}
            label={t("search_on_google", language)}
          />
        </ul>
      </CardContent>
    </Card>
  );
}
