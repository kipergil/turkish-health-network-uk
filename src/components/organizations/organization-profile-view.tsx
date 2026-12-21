import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  ClipboardList,
  ShieldCheck,
  Accessibility as AccessibilityIcon,
} from "lucide-react";
import { AccessibilityBadges } from "@/components/shared/accessibility-badges";
import { ClaimProfileSlot } from "@/components/ownership/claim-profile-card";
import { ChangeRequestDialog } from "@/components/shared/change-request-dialog";
import { ContactCard } from "@/components/profile/contact-card";
import { OpeningHoursTable } from "@/components/profile/opening-hours-table";
import { PrimaryActions } from "@/components/profile/primary-actions";
import {
  RelatedProfiles,
  type RelatedProfile,
} from "@/components/profile/related-profiles";
import { FaqList } from "@/components/shared/faq-list";
import { DirectusEditLink } from "@/components/shared/directus-edit-link";
import { FavoriteButton } from "@/components/shared/favorite-button";
import {
  LocationPreview,
  hasKnownLocation,
} from "@/components/shared/location-preview";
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
import { ProviderCard } from "@/components/providers/provider-card";
import { ReviewForm } from "@/components/reviews/review-form";
import { ReviewList } from "@/components/reviews/review-list";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getAllInsurances,
  getAllOrganizations,
  getOrganizationBySlug,
  getProvidersByOrganization,
  getPublishedReviewsForSubject,
  getSpecialitiesByIds,
  isFavorite,
  summarizeReviews,
} from "@/lib/data";
import {
  ORGANIZATION_TYPE_LABELS,
  ORGANIZATION_TYPE_PLURAL_LABELS,
  ORGANIZATION_TYPE_ROUTES,
  type OrganizationType,
} from "@/lib/constants/categories";
import { isAdmin } from "@/lib/admin";
import { directusItemAdminUrl } from "@/lib/directus/admin-url";
import { placeQueryFor } from "@/lib/geo";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { initialsFor } from "@/lib/initials";
import { organizationFaqs } from "@/lib/profile-faqs";
import { areaLabel, formatAddress } from "@/lib/profile-labels";
import { organizationJsonLd } from "@/lib/seo/structured-data";
import type { Organization } from "@/lib/schemas/organization";

export async function loadOrganizationForType(
  slug: string,
  expectedType: OrganizationType,
): Promise<Organization> {
  const organization = await getOrganizationBySlug(slug);
  if (!organization || organization.type !== expectedType) {
    notFound();
  }
  return organization;
}

export async function OrganizationProfileView({
  organization,
}: {
  organization: Organization;
}) {
  const { userId } = await auth();
  const [
    specialities,
    insurances,
    providers,
    reviews,
    alreadyFavorited,
    canEditInDirectus,
    language,
    allOrganizations,
  ] = await Promise.all([
    getSpecialitiesByIds(organization.specialityIds),
    getAllInsurances().then((all) =>
      all.filter((insurance) =>
        organization.insuranceIds.includes(insurance.id),
      ),
    ),
    getProvidersByOrganization(organization.id),
    getPublishedReviewsForSubject("organization", organization.id),
    userId ? isFavorite(userId, "organization", organization.id) : false,
    isAdmin(),
    getCurrentLanguage(),
    getAllOrganizations(),
  ]);

  const profilePath = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;
  const googleSearchQuery = `${organization.name} ${organization.address.city}`;
  const directusEditUrl = canEditInDirectus
    ? directusItemAdminUrl("organizations", organization.id)
    : null;
  const reviewSummary = summarizeReviews(reviews);
  const location = hasKnownLocation(organization.geo)
    ? { geo: organization.geo, placeQuery: placeQueryFor(organization) }
    : undefined;
  const typeLabel = ORGANIZATION_TYPE_LABELS[organization.type];
  const typePath = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}`;
  const pluralLower =
    ORGANIZATION_TYPE_PLURAL_LABELS[organization.type].toLowerCase();
  const area = areaLabel(organization.address);
  const subtitle = organization.turkishSpeakingStaff
    ? language === "tr"
      ? `Türkçe konuşulan ${t(`nhs_status_${organization.nhsStatus}`, language).toLowerCase()} kurum · ${area}`
      : `${typeLabel} with Turkish-speaking staff in ${area}`
    : `${typeLabel} · ${area}`;

  // Others of the same type, same city first.
  const sameType = allOrganizations.filter(
    (other) => other.type === organization.type && other.id !== organization.id,
  );
  const nearby: RelatedProfile[] = [
    ...sameType.filter(
      (other) => other.address.city === organization.address.city,
    ),
    ...sameType.filter(
      (other) => other.address.city !== organization.address.city,
    ),
  ]
    .slice(0, 3)
    .map((other) => ({
      href: `${typePath}/${other.slug}`,
      name: other.name,
      detail: `${typeLabel} · ${areaLabel(other.address)}`,
    }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={organizationJsonLd(organization)} />
      <BackButton
        fallbackHref={`/${ORGANIZATION_TYPE_ROUTES[organization.type]}`}
        language={language}
      />
      <PageBreadcrumbs
        items={[
          {
            label: ORGANIZATION_TYPE_PLURAL_LABELS[organization.type],
            href: `/${ORGANIZATION_TYPE_ROUTES[organization.type]}`,
          },
          { label: organization.name },
        ]}
      />

      <ProfileHeader
        title={organization.name}
        subtitle={subtitle}
        primaryActions={
          <PrimaryActions
            phone={organization.contact.phone}
            geo={location?.geo}
            website={organization.contact.website}
            language={language}
          />
        }
        photo={
          <ProfilePhoto
            src={organization.images[0]}
            alt={`${organization.name} logo`}
            initials={initialsFor(organization.name)}
            sizePx={160}
            variant="logo"
          />
        }
        facts={
          <ProfileFacts
            nhsStatus={organization.nhsStatus}
            turkishSpeaking={organization.turkishSpeakingStaff}
            verified={organization.verified}
            languages={organization.languagesSpoken}
            openingHours={organization.openingHours}
            metaParts={[]}
            reviewSummary={reviewSummary}
            updatedAt={organization.updatedAt}
            language={language}
          />
        }
        actions={
          <>
            <FavoriteButton
              subjectKind="organization"
              subjectId={organization.id}
              initialFavorited={alreadyFavorited}
              language={language}
            />
            <ShareButton
              data={buildShareData({
                title: organization.name,
                subtitleParts: [
                  ORGANIZATION_TYPE_LABELS[organization.type],
                  t(`nhs_status_${organization.nhsStatus}`, language),
                ],
                address: organization.address,
                contact: organization.contact,
                path: profilePath,
                siteUrl: SITE_URL,
                imageUrl: organization.images[0],
              })}
              language={language}
            />
            <ChangeRequestDialog
              subjectKind="organization"
              subjectId={organization.id}
              language={language}
            />
            {directusEditUrl ? (
              <DirectusEditLink href={directusEditUrl} />
            ) : null}
          </>
        }
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-xl font-semibold">
              About
            </h2>
            <p className="text-muted-foreground mt-2 max-w-prose text-base">
              {organization.description}
            </p>
          </section>

          <section aria-labelledby="visit-heading">
            <h2 id="visit-heading" className="text-xl font-semibold">
              Address and opening hours
            </h2>
            <div className="border-border bg-card mt-3 grid grid-cols-1 gap-4 rounded-lg border p-4 sm:grid-cols-2">
              <address className="text-sm not-italic">
                <span className="block font-medium">{organization.name}</span>
                {organization.address.line1}
                {organization.address.line2 ? (
                  <>, {organization.address.line2}</>
                ) : null}
                <br />
                {organization.address.city} {organization.address.postcode}
              </address>
              {organization.openingHours.length > 0 ? (
                <div>
                  <h3 className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">
                    {t("profile_opening_hours", language)}
                  </h3>
                  <OpeningHoursTable
                    openingHours={organization.openingHours}
                    language={language}
                  />
                </div>
              ) : null}
            </div>
          </section>

          <ProfileDetails
            groups={[
              {
                id: "services",
                label: "Services",
                icon: ClipboardList,
                items: specialities.map((speciality) => speciality.name),
              },
              {
                id: "insurance",
                label: "Insurance accepted",
                icon: ShieldCheck,
                items: insurances.map((insurance) => insurance.name),
              },
              organization.accessibility
                ? {
                    id: "accessibility",
                    label: "Accessibility",
                    icon: AccessibilityIcon,
                    content: (
                      <AccessibilityBadges
                        accessibility={organization.accessibility}
                      />
                    ),
                  }
                : null,
            ]}
          />

          {providers.length > 0 && (
            <section aria-labelledby="practitioners-heading">
              <h2 id="practitioners-heading" className="text-xl font-semibold">
                Practitioners here
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {providers.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    specialities={[]}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
          <ContactCard
            contact={organization.contact}
            addressLines={formatAddress(organization.address).split(", ")}
            location={location}
            openingHours={organization.openingHours}
            googleSearchQuery={googleSearchQuery}
            language={language}
          />
          <LocationPreview
            label={`${organization.name}, ${organization.address.city}`}
            placeQuery={placeQueryFor(organization)}
            geo={organization.geo}
          />
          <ClaimProfileSlot
            subjectKind="organization"
            subjectId={organization.id}
            userId={userId}
            language={language}
          />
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
            subjectKind="organization"
            subjectId={organization.id}
            profilePath={profilePath}
          />
        </div>
      </section>

      <div className="mt-8 max-w-3xl">
        <FaqList
          id="faq-heading"
          heading={`Questions about ${organization.name}`}
          items={organizationFaqs(organization)}
        />
      </div>

      <div className="mt-10">
        <RelatedProfiles
          heading={`Other ${pluralLower}`}
          profiles={nearby}
          moreHref={typePath}
          moreLabel={`See all ${pluralLower}`}
        />
      </div>
    </div>
  );
}
