import Link from "next/link";
import { MapPin } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CardActions } from "@/components/shared/card-actions";
import { CardPhoto } from "@/components/shared/card-photo";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { RatingSummary } from "@/components/shared/rating-summary";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import { PROVIDER_CATEGORY_ROUTES } from "@/lib/constants/categories";
import { getOrganizationsByIds, getReviewSummary } from "@/lib/data";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { initialsFor } from "@/lib/initials";
import {
  areaLabel,
  capitalize,
  hasSpecificRole,
  practitionerRole,
  providerDisplayName,
} from "@/lib/profile-labels";
import type { Provider } from "@/lib/schemas/provider";
import type { Speciality } from "@/lib/schemas/speciality";

/**
 * A provider as it appears in a listing: what they do, where they practise,
 * and whether they see NHS or private patients. Deliberately few labels;
 * the Verified mark sits alone in the top corner so it reads as a mark on
 * the record rather than one more tag. Contact actions are on the profile.
 */
export async function ProviderCard({
  provider,
  specialities,
}: {
  provider: Provider;
  specialities: Speciality[];
}) {
  const [language, reviewSummary, organizations] = await Promise.all([
    getCurrentLanguage(),
    getReviewSummary("provider", provider.id),
    getOrganizationsByIds(provider.organizationIds),
  ]);
  const href = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
  const primaryOrganization = organizations[0];
  const name = providerDisplayName(provider);
  const role = capitalize(practitionerRole(provider, language));
  // "Gynaecologist" already says the speciality; a plain "Doctor" does not,
  // so only then are the speciality names added to the line.
  const roleLine = hasSpecificRole(provider)
    ? role
    : [role, ...specialities.slice(0, 2).map((item) => item.name)].join(" · ");

  return (
    <Card className="hover:border-primary/40 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <CardPhoto
          src={provider.photoUrl}
          alt={name}
          fallback={initialsFor(provider.name)}
        />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={href}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {name}
            </Link>
          </h3>
          <p className="text-muted-foreground line-clamp-2 text-sm">
            {roleLine}
          </p>
          {primaryOrganization ? (
            <p className="text-muted-foreground mt-0.5 flex items-start gap-1 text-sm">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2">
                {primaryOrganization.name} ·{" "}
                {areaLabel(primaryOrganization.address)}
              </span>
            </p>
          ) : null}
        </div>
        {provider.verified ? (
          <VerifiedStamp language={language} className="mt-0.5" />
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <NhsStatusBadge status={provider.nhsStatus} language={language} />
          {provider.turkishSpeaking ? (
            <TurkishSpeakingBadge language={language} />
          ) : null}
        </div>
        {reviewSummary ? (
          <RatingSummary summary={reviewSummary} language={language} />
        ) : null}
        <CardActions language={language} />
      </CardContent>
    </Card>
  );
}
