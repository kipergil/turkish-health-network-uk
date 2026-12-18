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
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t, type MessageKey } from "@/lib/i18n/messages";
import { googleMapsDirectionsUrl, googleMapsPlaceUrl } from "@/lib/geo";
import { googleSearchUrl } from "@/lib/search";
import type { ContactInfo, GeoPoint } from "@/lib/schemas/common";

function ActionTile({
  href,
  icon: Icon,
  label,
  external = true,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
}) {
  return (
    <Button
      variant="outline"
      asChild
      className="hover:border-primary/40 aspect-square h-auto w-full flex-col gap-1.5 p-2 text-center whitespace-normal pointer-coarse:h-auto"
    >
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        <Icon className="size-5" aria-hidden="true" />
        <span className="text-xs leading-tight font-medium">{label}</span>
      </a>
    </Button>
  );
}

/**
 * Every contact/wayfinding action (call, email, website, Instagram, maps,
 * directions, Google search) as one uniform grid of square icon tiles,
 * shared by both provider and organization profile pages instead of each
 * keeping its own mix of plain text links and full-width buttons.
 */
export async function ContactActionGrid({
  contact,
  location,
  googleSearchQuery,
}: {
  contact: ContactInfo;
  /** The place's own name+address as a Maps query, plus its coordinates for directions. */
  location?: { geo: GeoPoint; placeQuery: string };
  googleSearchQuery: string;
}) {
  const language = await getCurrentLanguage();
  const label = (key: MessageKey) => t(key, language);

  return (
    <div className="grid grid-cols-3 gap-2">
      {contact.phone ? (
        <ActionTile
          href={`tel:${contact.phone}`}
          icon={Phone}
          label={label("contact_call")}
          external={false}
        />
      ) : null}
      {contact.email ? (
        <ActionTile
          href={`mailto:${contact.email}`}
          icon={Mail}
          label={label("contact_email")}
          external={false}
        />
      ) : null}
      {contact.website ? (
        <ActionTile
          href={contact.website}
          icon={Globe}
          label={label("contact_website")}
        />
      ) : null}
      {contact.instagram ? (
        <ActionTile
          href={contact.instagram}
          icon={AtSign}
          label={label("contact_instagram")}
        />
      ) : null}
      {location ? (
        <ActionTile
          href={googleMapsPlaceUrl(location.placeQuery)}
          icon={MapPin}
          label={label("contact_maps")}
        />
      ) : null}
      {location ? (
        <ActionTile
          href={googleMapsDirectionsUrl(location.geo)}
          icon={Navigation}
          label={label("contact_directions")}
        />
      ) : null}
      <ActionTile
        href={googleSearchUrl(googleSearchQuery)}
        icon={Search}
        label={label("contact_search")}
      />
    </div>
  );
}
