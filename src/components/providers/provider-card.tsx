import Link from "next/link";
import { Navigation, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LanguageIndicator } from "@/components/shared/language-indicator";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { RatingSummary } from "@/components/shared/rating-summary";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import {
  PROVIDER_CATEGORY_LABELS,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import { getOrganizationsByIds, getReviewSummary } from "@/lib/data";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t } from "@/lib/i18n/messages";
import { initialsFor } from "@/lib/initials";
import type { Provider } from "@/lib/schemas/provider";
import type { Speciality } from "@/lib/schemas/speciality";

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

  const visibleSpecialities = specialities.slice(0, 2);
  const hiddenSpecialities = specialities.slice(2);
  const hasLanguages = provider.languagesSpoken.length > 0;

  return (
    <Card className="hover:border-primary/40 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <Avatar className="size-14 shrink-0 sm:size-16">
          {provider.photoUrl ? (
            <AvatarImage
              src={provider.photoUrl}
              alt=""
              className="object-cover"
            />
          ) : null}
          <AvatarFallback className="bg-muted text-foreground text-base font-medium">
            {initialsFor(provider.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={href}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {provider.title} {provider.name}
            </Link>
          </h3>
          <p className="text-muted-foreground text-sm">
            {PROVIDER_CATEGORY_LABELS[provider.category]}
            {primaryOrganization
              ? ` · ${primaryOrganization.address.city}`
              : ""}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <NhsStatusBadge status={provider.nhsStatus} language={language} />
          {provider.turkishSpeaking ? (
            <TurkishSpeakingBadge language={language} />
          ) : null}
          {provider.verified ? <VerifiedStamp language={language} /> : null}
          {visibleSpecialities.map((speciality) => (
            <Badge
              key={speciality.id}
              variant="outline"
              className="h-6 text-xs"
            >
              {speciality.name}
            </Badge>
          ))}
          {hiddenSpecialities.length > 0 ? (
            <Badge
              variant="outline"
              className="h-6 text-xs"
              title={hiddenSpecialities.map((item) => item.name).join(", ")}
            >
              +{hiddenSpecialities.length}
            </Badge>
          ) : null}
          {hasLanguages ? (
            <LanguageIndicator
              languages={provider.languagesSpoken}
              className="static ml-auto"
            />
          ) : null}
        </div>
        {reviewSummary ? (
          <RatingSummary summary={reviewSummary} language={language} />
        ) : null}
        {provider.contact.phone || primaryOrganization ? (
          <div className="relative z-10 flex flex-wrap items-center gap-2 border-t pt-3">
            {provider.contact.phone ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 rounded-full px-3.5 text-sm pointer-coarse:h-11"
              >
                <a href={`tel:${provider.contact.phone}`}>
                  <Phone className="size-4" aria-hidden="true" />
                  {t("contact_call", language)}
                </a>
              </Button>
            ) : null}
            {primaryOrganization ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 rounded-full px-3.5 text-sm pointer-coarse:h-11"
              >
                <a
                  href={googleMapsDirectionsUrl(primaryOrganization.geo)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="size-4" aria-hidden="true" />
                  {t("contact_directions", language)}
                </a>
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
