import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  GraduationCap,
  ShieldCheck,
  Accessibility as AccessibilityIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AccessibilityBadges } from "@/components/shared/accessibility-badges";
import { ChangeRequestDialog } from "@/components/shared/change-request-dialog";
import { ContactActionGrid } from "@/components/shared/contact-action-grid";
import { DirectusEditLink } from "@/components/shared/directus-edit-link";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { LocationPreview } from "@/components/shared/location-preview";
import { BackButton } from "@/components/shared/back-button";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import {
  ProfileDetails,
  ProfileFacts,
  ProfileHeader,
} from "@/components/shared/profile-header";
import { ProfilePhoto } from "@/components/shared/profile-photo";
import { ShareButton } from "@/components/shared/share-button";
import { SITE_URL } from "@/lib/constants/site";
import { t } from "@/lib/i18n/messages";
import { buildShareData } from "@/lib/share";
import { OrganizationCard } from "@/components/organizations/organization-card";
import { ReviewForm } from "@/components/reviews/review-form";
import { ReviewList } from "@/components/reviews/review-list";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getInsurancesByIds,
  getOrganizationsByIds,
  getProviderBySlug,
  getPublishedReviewsForSubject,
  getSpecialitiesByIds,
  isFavorite,
  summarizeReviews,
} from "@/lib/data";
import {
  PROVIDER_CATEGORY_LABELS,
  PROVIDER_CATEGORY_PLURAL_LABELS,
  PROVIDER_CATEGORY_ROUTES,
  type ProviderCategory,
} from "@/lib/constants/categories";
import { isAdmin } from "@/lib/admin";
import { directusItemAdminUrl } from "@/lib/directus/admin-url";
import { placeQueryFor } from "@/lib/geo";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { initialsFor } from "@/lib/initials";
import { providerJsonLd } from "@/lib/seo/structured-data";
import type { Provider } from "@/lib/schemas/provider";

export async function loadProviderForCategory(
  slug: string,
  expectedCategory: ProviderCategory,
): Promise<Provider> {
  const provider = await getProviderBySlug(slug);
  if (!provider || provider.category !== expectedCategory) {
    notFound();
  }
  return provider;
}

export async function ProviderProfileView({
  provider,
}: {
  provider: Provider;
}) {
  const { userId } = await auth();
  const [
    specialities,
    insurances,
    organizations,
    reviews,
    alreadyFavorited,
    canEditInDirectus,
    language,
  ] = await Promise.all([
    getSpecialitiesByIds(provider.specialityIds),
    getInsurancesByIds(provider.insuranceIds),
    getOrganizationsByIds(provider.organizationIds),
    getPublishedReviewsForSubject("provider", provider.id),
    userId ? isFavorite(userId, "provider", provider.id) : false,
    isAdmin(),
    getCurrentLanguage(),
  ]);

  const primaryOrganization = organizations[0];
  const profilePath = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
  const directusEditUrl = canEditInDirectus
    ? directusItemAdminUrl("providers", provider.id)
    : null;
  const reviewSummary = summarizeReviews(reviews);
  const location = primaryOrganization
    ? {
        geo: primaryOrganization.geo,
        placeQuery: placeQueryFor(primaryOrganization),
      }
    : undefined;
  const googleSearchQuery = [
    provider.title,
    provider.name,
    PROVIDER_CATEGORY_LABELS[provider.category],
    primaryOrganization?.name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd data={providerJsonLd(provider, specialities, organizations)} />
      <BackButton
        fallbackHref={`/${PROVIDER_CATEGORY_ROUTES[provider.category]}`}
        language={language}
      />
      <PageBreadcrumbs
        items={[
          {
            label: PROVIDER_CATEGORY_PLURAL_LABELS[provider.category],
            href: `/${PROVIDER_CATEGORY_ROUTES[provider.category]}`,
          },
          { label: `${provider.title} ${provider.name}` },
        ]}
      />

      <ProfileHeader
        title={`${provider.title} ${provider.name}`}
        photo={
          <ProfilePhoto
            src={provider.photoUrl}
            alt=""
            initials={initialsFor(provider.name)}
            sizePx={144}
            variant="portrait"
          />
        }
        facts={
          <ProfileFacts
            nhsStatus={provider.nhsStatus}
            turkishSpeaking={provider.turkishSpeaking}
            verified={provider.verified}
            languages={provider.languagesSpoken}
            metaParts={[
              PROVIDER_CATEGORY_LABELS[provider.category],
              specialities.map((s) => s.name).join(", "),
            ]}
            reviewSummary={reviewSummary}
            updatedAt={provider.updatedAt}
            language={language}
          />
        }
        actions={
          <>
            <FavoriteButton
              subjectKind="provider"
              subjectId={provider.id}
              initialFavorited={alreadyFavorited}
              language={language}
            />
            <ShareButton
              data={buildShareData({
                title: `${provider.title} ${provider.name}`,
                subtitleParts: [
                  PROVIDER_CATEGORY_LABELS[provider.category],
                  specialities.map((s) => s.name).join(", "),
                  t(`nhs_status_${provider.nhsStatus}`, language),
                ],
                placeName: primaryOrganization?.name,
                address: primaryOrganization?.address,
                contact: provider.contact,
                fallbackContact: primaryOrganization?.contact,
                path: profilePath,
                siteUrl: SITE_URL,
                imageUrl: provider.photoUrl,
              })}
              language={language}
            />
            <ChangeRequestDialog
              subjectKind="provider"
              subjectId={provider.id}
              language={language}
            />
            {directusEditUrl ? (
              <DirectusEditLink href={directusEditUrl} />
            ) : null}
          </>
        }
      />

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="min-w-0 space-y-8 md:col-span-2">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-xl font-semibold">
              About
            </h2>
            <p className="text-muted-foreground mt-2 text-base">
              {provider.bio}
            </p>
          </section>

          <ProfileDetails
            groups={[
              {
                id: "qualifications",
                label: "Qualifications",
                icon: GraduationCap,
                items: provider.qualifications,
                note:
                  provider.registrationBody && provider.registrationNumber
                    ? `${provider.registrationBody} registration: ${provider.registrationNumber}`
                    : null,
              },
              {
                id: "insurance",
                label: "Insurance accepted",
                icon: ShieldCheck,
                items: insurances.map((insurance) => insurance.name),
              },
              provider.accessibility
                ? {
                    id: "accessibility",
                    label: "Accessibility",
                    icon: AccessibilityIcon,
                    content: (
                      <AccessibilityBadges
                        accessibility={provider.accessibility}
                      />
                    ),
                  }
                : null,
            ]}
          />

          {organizations.length > 0 && (
            <section aria-labelledby="practices-heading">
              <h2 id="practices-heading" className="text-xl font-semibold">
                Practices at
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {organizations.map((organization) => (
                  <OrganizationCard
                    key={organization.id}
                    organization={organization}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-4 md:sticky md:top-24 md:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ContactActionGrid
                contact={provider.contact}
                location={location}
                googleSearchQuery={googleSearchQuery}
              />
            </CardContent>
          </Card>
          {primaryOrganization ? (
            <LocationPreview
              label={`${primaryOrganization.name}, ${primaryOrganization.address.city}`}
              placeQuery={placeQueryFor(primaryOrganization)}
              geo={primaryOrganization.geo}
            />
          ) : null}
        </aside>
      </div>

      <section id="reviews" aria-labelledby="reviews-heading" className="mt-8">
        <h2 id="reviews-heading" className="text-xl font-semibold">
          Reviews
        </h2>
        <div className="mt-2">
          <ReviewList reviews={reviews} />
        </div>
        <div className="mt-4">
          <ReviewForm
            subjectKind="provider"
            subjectId={provider.id}
            profilePath={profilePath}
          />
        </div>
      </section>
    </div>
  );
}
