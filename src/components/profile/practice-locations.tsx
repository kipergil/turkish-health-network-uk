import Link from "next/link";
import { OpeningHoursTable } from "@/components/profile/opening-hours-table";
import { OpenStatusIndicator } from "@/components/shared/open-status-indicator";
import {
  ORGANIZATION_TYPE_LABELS,
  ORGANIZATION_TYPE_ROUTES,
} from "@/lib/constants/categories";
import type { LanguageCode } from "@/lib/i18n/languages";
import { displayPhone, telHref } from "@/lib/phone";
import type { Organization } from "@/lib/schemas/organization";

/**
 * Where a provider can be seen, written out in full: place name, postal
 * address, phone and opening hours as text. A map alone can't be read by a
 * screen reader, copied into a message, or matched by a search for the
 * street or postcode.
 */
export function PracticeLocations({
  heading,
  organizations,
  language,
}: {
  heading: string;
  organizations: readonly Organization[];
  language: LanguageCode;
}) {
  if (organizations.length === 0) return null;
  return (
    <section aria-labelledby="practices-heading">
      <h2 id="practices-heading" className="text-xl font-semibold">
        {heading}
      </h2>
      <ul className="mt-3 space-y-3">
        {organizations.map((organization) => (
          <li
            key={organization.id}
            className="border-border bg-card grid grid-cols-1 gap-4 rounded-lg border p-4 sm:grid-cols-2"
          >
            <div className="min-w-0">
              <h3 className="font-semibold">
                <Link
                  href={`/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`}
                  className="text-primary hover:underline"
                >
                  {organization.name}
                </Link>
              </h3>
              <p className="text-muted-foreground text-sm">
                {ORGANIZATION_TYPE_LABELS[organization.type]}
              </p>
              <address className="mt-2 text-sm not-italic">
                {organization.address.line1}
                {organization.address.line2 ? (
                  <>, {organization.address.line2}</>
                ) : null}
                <br />
                {organization.address.city} {organization.address.postcode}
              </address>
              {organization.contact.phone ? (
                <p className="mt-1 text-sm tabular-nums">
                  <a
                    href={telHref(organization.contact.phone)}
                    data-track="call_click"
                    className="hover:underline"
                  >
                    {displayPhone(organization.contact.phone)}
                  </a>
                </p>
              ) : null}
            </div>
            {organization.openingHours.length > 0 ? (
              <div className="space-y-2">
                <OpenStatusIndicator
                  openingHours={organization.openingHours}
                  language={language}
                />
                <OpeningHoursTable
                  openingHours={organization.openingHours}
                  language={language}
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
