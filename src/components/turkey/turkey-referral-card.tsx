import Link from "next/link";
import { AtSign, Globe, Phone } from "lucide-react";
import { CardPhoto } from "@/components/shared/card-photo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DirectusEditLink } from "@/components/shared/directus-edit-link";
import { GoogleSearchLink } from "@/components/shared/google-search-link";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import { directusItemAdminUrl } from "@/lib/directus/admin-url";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { initialsFor } from "@/lib/initials";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";

/**
 * Same card shell as ProviderCard/OrganizationCard (photo, verified stamp,
 * hover lift). The name links to the entry's own page; the contact buttons
 * sit above that stretched link (`relative z-10`) so they stay clickable.
 */
export async function TurkeyReferralCard({
  referral,
  canEditInDirectus = false,
}: {
  referral: TurkeyReferral;
  canEditInDirectus?: boolean;
}) {
  const language = await getCurrentLanguage();
  const directusEditUrl = canEditInDirectus
    ? directusItemAdminUrl("turkey_referrals", referral.id)
    : null;
  const googleSearchQuery = [
    referral.title,
    referral.name,
    referral.city,
    referral.city.toLowerCase() === "turkey" ? null : "Turkey",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Card className="hover:border-primary/30 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <CardPhoto
          src={referral.photoUrl}
          alt={[referral.title, referral.name].filter(Boolean).join(" ")}
          fallback={initialsFor(referral.name)}
        />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={`/turkey-doctors/${referral.slug}`}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {referral.title ? `${referral.title} ` : ""}
              {referral.name}
            </Link>
          </h3>
          <p className="text-muted-foreground text-sm">
            {referral.specialityText} · {referral.city}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {referral.verified ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <VerifiedStamp language={language} />
          </div>
        ) : null}
        {referral.affiliation ? (
          <p className="text-muted-foreground line-clamp-2 text-sm">
            {referral.affiliation}
          </p>
        ) : null}
        {referral.notes ? (
          <p className="text-foreground/90 line-clamp-2 text-sm">
            {referral.notes}
          </p>
        ) : null}
        <div className="relative z-10 flex flex-wrap gap-2">
          {referral.phone ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a href={`tel:${referral.phone}`}>
                <Phone aria-hidden="true" />
                {referral.phone}
              </a>
            </Button>
          ) : null}
          {referral.website ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a
                href={referral.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe aria-hidden="true" />
                Website
              </a>
            </Button>
          ) : null}
          {referral.instagram ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a
                href={referral.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <AtSign aria-hidden="true" />
                Instagram
              </a>
            </Button>
          ) : null}
        </div>
        <div className="relative z-10 flex items-center justify-between gap-2">
          <GoogleSearchLink query={googleSearchQuery} />
          {directusEditUrl ? (
            <DirectusEditLink href={directusEditUrl} iconOnly />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
