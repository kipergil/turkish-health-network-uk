import Link from "next/link";
import { Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CardViewLink } from "@/components/shared/card-view-link";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { RatingSummary } from "@/components/shared/rating-summary";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import {
  ORGANIZATION_TYPE_LABELS,
  ORGANIZATION_TYPE_ROUTES,
} from "@/lib/constants/categories";
import { getReviewSummary } from "@/lib/data";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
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
        <Avatar className="bg-muted size-14 shrink-0 rounded-xl after:rounded-xl sm:size-16">
          {organization.images[0] ? (
            <AvatarImage
              src={organization.images[0]}
              alt=""
              className="bg-muted rounded-xl object-contain p-1"
            />
          ) : null}
          <AvatarFallback className="bg-muted text-muted-foreground rounded-xl">
            <Building2 className="size-6" aria-hidden="true" />
          </AvatarFallback>
        </Avatar>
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
            {ORGANIZATION_TYPE_LABELS[organization.type]} ·{" "}
            {organization.address.city}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <NhsStatusBadge status={organization.nhsStatus} language={language} />
          {organization.turkishSpeakingStaff ? (
            <TurkishSpeakingBadge language={language} />
          ) : null}
        </div>
        {reviewSummary ? (
          <RatingSummary summary={reviewSummary} language={language} />
        ) : null}
        <p className="text-foreground/90 line-clamp-2 text-sm">
          {organization.description}
        </p>
        <CardViewLink href={href} language={language} />
      </CardContent>
    </Card>
  );
}
