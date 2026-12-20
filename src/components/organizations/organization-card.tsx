import Link from "next/link";
import { Building2, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CardActions } from "@/components/shared/card-actions";
import { CardPhoto } from "@/components/shared/card-photo";
import { hasKnownLocation } from "@/components/shared/location-preview";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { OpenStatusIndicator } from "@/components/shared/open-status-indicator";
import { RatingSummary } from "@/components/shared/rating-summary";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import {
  ORGANIZATION_TYPE_LABELS,
  ORGANIZATION_TYPE_ROUTES,
} from "@/lib/constants/categories";
import { getReviewSummary } from "@/lib/data";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { areaLabel } from "@/lib/profile-labels";
import type { Organization } from "@/lib/schemas/organization";

export async function OrganizationCard({
  organization,
}: {
  organization: Organization;
}) {
  const [language, reviewSummary] = await Promise.all([
    getCurrentLanguage(),
    getReviewSummary("organization", organization.id),
  ]);
  const href = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;

  return (
    <Card className="hover:border-primary/40 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <CardPhoto
          src={organization.images[0]}
          alt={`${organization.name} logo`}
          variant="logo"
          fallback={
            <Building2
              className="text-muted-foreground size-6"
              aria-hidden="true"
            />
          }
        />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={href}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {organization.name}
            </Link>
          </h3>
          <p className="text-muted-foreground text-sm">
            {ORGANIZATION_TYPE_LABELS[organization.type]}
          </p>
          <p className="text-muted-foreground mt-0.5 flex items-start gap-1 text-sm">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-2">
              {organization.address.line1}, {areaLabel(organization.address)}
            </span>
          </p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {organization.verified ? <VerifiedStamp language={language} /> : null}
          <NhsStatusBadge status={organization.nhsStatus} language={language} />
          {organization.turkishSpeakingStaff ? (
            <TurkishSpeakingBadge language={language} />
          ) : null}
          <OpenStatusIndicator
            openingHours={organization.openingHours}
            language={language}
          />
        </div>
        {reviewSummary ? (
          <RatingSummary summary={reviewSummary} language={language} />
        ) : null}
        <p className="text-foreground/90 line-clamp-2 text-sm">
          {organization.description}
        </p>
        <CardActions
          phone={organization.contact.phone}
          website={organization.contact.website}
          geo={
            hasKnownLocation(organization.geo) ? organization.geo : undefined
          }
          language={language}
        />
      </CardContent>
    </Card>
  );
}
