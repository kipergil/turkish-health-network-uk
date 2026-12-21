import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  GraduationCap,
  ShieldCheck,
  Accessibility as AccessibilityIcon,
} from "lucide-react";
import { AccessibilityBadges } from "@/components/shared/accessibility-badges";
import { ClaimProfileSlot } from "@/components/ownership/claim-profile-card";
import { ChangeRequestDialog } from "@/components/shared/change-request-dialog";
import { ContactCard } from "@/components/profile/contact-card";
import { PracticeLocations } from "@/components/profile/practice-locations";
import { PrimaryActions } from "@/components/profile/primary-actions";
import { QuickFacts, type QuickFact } from "@/components/profile/quick-facts";
import {
  RelatedProfiles,
  type RelatedProfile,
} from "@/components/profile/related-profiles";
import { QuickLinkChips } from "@/components/listing/quick-link-chips";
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
import { ReviewForm } from "@/components/reviews/review-form";
import { ReviewList } from "@/components/reviews/review-list";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getInsurancesByIds,
  getOrganizationsByIds,
  getProviderBySlug,
  getProvidersByCategory,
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
import { LANGUAGE_LABELS } from "@/lib/constants/languages";
import { providerFaqs, shortName } from "@/lib/profile-faqs";
import {
  areaLabel,
  bareRegistrationNumber,
  capitalize,
  formatAddress,
  practitionerRole,
  providerDisplayName,
  providerTagline,
  registerCheckUrl,
} from "@/lib/profile-labels";
import type { Organization } from "@/lib/schemas/organization";
import { providerJsonLd } from "@/lib/seo/structured-data";
import type { Provider } from "@/lib/schemas/provider";

/** The first linked organization: the practice a provider is mainly seen at. */
export async function primaryOrganizationOf(
  provider: Provider,
): Promise<Organization | undefined> {
  const [organization] = await getOrganizationsByIds(provider.organizationIds);
  return organization;
}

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
    sameCategory,
  ] = await Promise.all([
    getSpecialitiesByIds(provider.specialityIds),
    getInsurancesByIds(provider.insuranceIds),
    getOrganizationsByIds(provider.organizationIds),
    getPublishedReviewsForSubject("provider", provider.id),
    userId ? isFavorite(userId, "provider", provider.id) : false,
    isAdmin(),
    getCurrentLanguage(),
    getProvidersByCategory(provider.category),
  ]);

  const name = providerDisplayName(provider);
  const short = shortName(provider);
  const categoryPath = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}`;
  const profilePath = `${categoryPath}/${provider.slug}`;
  const primaryOrganization = organizations[0];
  const primarySpeciality = specialities[0];
  const directusEditUrl = canEditInDirectus
    ? directusItemAdminUrl("providers", provider.id)
    : null;
  const reviewSummary = summarizeReviews(reviews);
  const location =
    primaryOrganization && hasKnownLocation(primaryOrganization.geo)
      ? {
          geo: primaryOrganization.geo,
          placeQuery: placeQueryFor(primaryOrganization),
        }
      : undefined;
  const phone = provider.contact.phone ?? primaryOrganization?.contact.phone;
  const website =
    provider.contact.website ?? primaryOrganization?.contact.website;
  const contact = { ...provider.contact, phone, website };
  const googleSearchQuery = [
    provider.title,
    provider.name,
    PROVIDER_CATEGORY_LABELS[provider.category],
    primaryOrganization?.name,
  ]
    .filter(Boolean)
    .join(" ");

  const registerUrl =
    provider.registrationBody && provider.registrationNumber
      ? registerCheckUrl(provider.registrationBody, provider.registrationNumber)
      : null;
  const registrationText =
    provider.registrationBody && provider.registrationNumber
      ? `${provider.registrationBody} ${bareRegistrationNumber(provider.registrationNumber)}`
      : null;

  const facts: QuickFact[] = [
    {
      label: t("profile_speaks", language),
      value: provider.languagesSpoken
        .map((code) => LANGUAGE_LABELS[code])
        .join(", "),
    },
    {
      label: t("profile_care_type", language),
      value: t(`nhs_status_${provider.nhsStatus}`, language),
    },
  ];
  if (provider.yearsOfExperience) {
    facts.push({
      label: t("profile_experience", language),
      value: `${provider.yearsOfExperience} ${t("profile_years", language)}`,
    });
  }
  if (registrationText) {
    facts.push({
      label: t("profile_registration", language),
      value: registrationText,
    });
  }

  // Others to consider: same category, sharing a speciality where possible.
  const sharesSpeciality = (other: Provider) =>
    other.specialityIds.some((id) => provider.specialityIds.includes(id));
  const candidates = sameCategory.filter((other) => other.id !== provider.id);
  const similar = [
    ...candidates.filter(sharesSpeciality),
    ...candidates.filter((other) => !sharesSpeciality(other)),
  ].slice(0, 3);
  const similarOrganizations = await Promise.all(
    similar.map((other) => primaryOrganizationOf(other)),
  );
  const relatedProfiles: RelatedProfile[] = similar.map((other, index) => {
    const organization = similarOrganizations[index];
    return {
      href: `/${PROVIDER_CATEGORY_ROUTES[other.category]}/${other.slug}`,
      name: providerDisplayName(other),
      detail: [
        capitalize(practitionerRole(other, language)),
        organization ? areaLabel(organization.address) : null,
      ]
        .filter(Boolean)
        .join(" · "),
    };
  });
  const pluralLower =
    PROVIDER_CATEGORY_PLURAL_LABELS[provider.category].toLowerCase();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={providerJsonLd(provider, specialities, organizations)} />
      <BackButton fallbackHref={categoryPath} language={language} />
      <PageBreadcrumbs
        items={[
          {
            label: PROVIDER_CATEGORY_PLURAL_LABELS[provider.category],
            href: categoryPath,
          },
          ...(primarySpeciality
            ? [
                {
                  label: primarySpeciality.name,
                  href: `${categoryPath}?speciality=${primarySpeciality.slug}`,
                },
              ]
            : []),
          { label: name },
        ]}
      />

      <ProfileHeader
        title={name}
        subtitle={providerTagline(provider, primaryOrganization, language)}
        photo={
          <ProfilePhoto
            src={provider.photoUrl}
            alt={name}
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
            languages={[]}
            metaParts={[]}
            reviewSummary={reviewSummary}
            updatedAt={provider.updatedAt}
            registration={
              registrationText ? (
                <>
                  {registrationText}
                  {registerUrl ? (
                    <>
                      {" · "}
                      <a
                        href={registerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary font-medium hover:underline"
                      >
                        {t("profile_check_register", language)}
                      </a>
                    </>
                  ) : null}
                </>
              ) : undefined
            }
            language={language}
          />
        }
        primaryActions={
          <PrimaryActions
            phone={phone}
            geo={location?.geo}
            website={website}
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
                title: name,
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

      <QuickFacts facts={facts} />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-xl font-semibold">
              About
            </h2>
            <p className="text-muted-foreground mt-2 max-w-prose text-base">
              {provider.bio}
            </p>
          </section>

          {specialities.length > 0 ? (
            <section aria-labelledby="care-heading">
              <h2 id="care-heading" className="text-xl font-semibold">
                Areas of care
              </h2>
              <div className="mt-3">
                <QuickLinkChips
                  label={`Other ${pluralLower} by speciality`}
                  links={[
                    ...specialities.map((speciality) => ({
                      label: speciality.name,
                      href: `${categoryPath}?speciality=${speciality.slug}`,
                      count: sameCategory.filter((other) =>
                        other.specialityIds.includes(speciality.id),
                      ).length,
                    })),
                    {
                      label: `All ${pluralLower}`,
                      href: categoryPath,
                      count: sameCategory.length,
                    },
                  ]}
                />
              </div>
            </section>
          ) : null}

          <PracticeLocations
            heading={`Where to see ${short}`}
            organizations={organizations}
            language={language}
          />

          <ProfileDetails
            groups={[
              {
                id: "qualifications",
                label: "Qualifications",
                icon: GraduationCap,
                items: provider.qualifications,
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

          <section id="reviews" aria-labelledby="reviews-heading">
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

          <FaqList
            id="faq-heading"
            heading={`Questions about ${short}`}
            items={providerFaqs(provider, organizations)}
          />
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
          <ContactCard
            contact={contact}
            placeName={primaryOrganization?.name}
            addressLines={
              primaryOrganization
                ? formatAddress(primaryOrganization.address).split(", ")
                : undefined
            }
            location={location}
            openingHours={primaryOrganization?.openingHours}
            googleSearchQuery={googleSearchQuery}
            language={language}
          />
          {primaryOrganization ? (
            <LocationPreview
              label={`${primaryOrganization.name}, ${primaryOrganization.address.city}`}
              placeQuery={placeQueryFor(primaryOrganization)}
              geo={primaryOrganization.geo}
            />
          ) : null}
          <ClaimProfileSlot
            subjectKind="provider"
            subjectId={provider.id}
            userId={userId}
            language={language}
          />
        </aside>
      </div>

      <div className="mt-10">
        <RelatedProfiles
          heading={`Other Turkish-speaking ${pluralLower}`}
          profiles={relatedProfiles}
          moreHref={categoryPath}
          moreLabel={`See all ${sameCategory.length} ${pluralLower}`}
        />
      </div>
    </div>
  );
}
