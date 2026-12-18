import { ExternalLink } from "lucide-react";
import { LocationMap } from "@/components/shared/location-map";
import { googleMapsPlaceUrl } from "@/lib/geo";
import type { GeoPoint } from "@/lib/schemas/common";

/** A location counts as known only for finite, non-(0,0) coordinates. */
export function hasKnownLocation(
  geo: GeoPoint | null | undefined,
): geo is GeoPoint {
  return (
    !!geo &&
    Number.isFinite(geo.lat) &&
    Number.isFinite(geo.lng) &&
    !(geo.lat === 0 && geo.lng === 0)
  );
}

/**
 * A real map for the place, with a link out to its Google Maps listing.
 * Renders nothing when the location isn't known, so there's never an empty
 * placeholder box on the page.
 */
export function LocationPreview({
  label,
  placeQuery,
  geo,
}: {
  label: string;
  placeQuery: string;
  geo?: GeoPoint | null;
}) {
  if (!hasKnownLocation(geo)) return null;

  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border">
      <LocationMap geo={geo} label={label} />
      <a
        href={googleMapsPlaceUrl(placeQuery)}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:bg-accent flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium transition-colors"
      >
        <span className="text-foreground/90 truncate">{label}</span>
        <span className="inline-flex shrink-0 items-center gap-1">
          Open in Google Maps
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
