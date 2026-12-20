import type { Metadata } from "next";
import {
  PROVIDER_CATEGORY_PLURAL_LABELS,
  PROVIDER_CATEGORY_ROUTES,
  ORGANIZATION_TYPE_LABELS,
  ORGANIZATION_TYPE_PLURAL_LABELS,
  ORGANIZATION_TYPE_ROUTES,
  type ProviderCategory,
  type OrganizationType,
} from "@/lib/constants/categories";
import { LANGUAGE_LABELS } from "@/lib/constants/languages";
import { SITE_NAME } from "@/lib/constants/site";
import {
  areaLabel,
  bareRegistrationNumber,
  capitalize,
  practitionerRole,
  providerDisplayName,
} from "@/lib/profile-labels";
import type { Provider } from "@/lib/schemas/provider";
import type { Organization } from "@/lib/schemas/organization";
import type { Page } from "@/lib/schemas/page";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";

const DESCRIPTION_LIMIT = 160;

/**
 * The site-wide share image (`app/opengraph-image.tsx`). A page that sets
 * its own `openGraph` replaces the layout's whole object, the inherited
 * image included, so it has to be named again here.
 */
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

function clip(text: string, limit = DESCRIPTION_LIMIT): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * The one place page metadata is assembled, so every page gets the same
 * three things search engines and share previews need: a canonical URL
 * (query strings such as `?sort=` or `?speciality=` all point back to the
 * bare path), an Open Graph URL that is the page's own rather than the
 * homepage's, and matching share title/description.
 *
 * `path` is site-relative; the root layout's `metadataBase` makes it absolute.
 */
export function buildMetadata({
  title,
  description,
  path,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  /** `false` keeps the page out of search results (account and utility pages). */
  index?: boolean;
}): Metadata {
  const clipped = clip(description);
  return {
    title,
    description: clipped,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      title,
      description: clipped,
      url: path,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: clipped,
      images: [SHARE_IMAGE.url],
    },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export function providerCategoryMetadata(category: ProviderCategory): Metadata {
  const plural = PROVIDER_CATEGORY_PLURAL_LABELS[category];
  return buildMetadata({
    title: `Turkish-speaking ${plural} in the UK`,
    description: `Find ${plural.toLowerCase()} who consult in Turkish across the UK. See where they practise, NHS or private status, accepted insurance and how to book.`,
    path: `/${PROVIDER_CATEGORY_ROUTES[category]}`,
  });
}

export function organizationTypeMetadata(type: OrganizationType): Metadata {
  const plural = ORGANIZATION_TYPE_PLURAL_LABELS[type];
  return buildMetadata({
    title: `${plural} with Turkish-speaking staff in the UK`,
    description: `Find ${plural.toLowerCase()} serving the Turkish-speaking community across the UK, with addresses, opening hours, NHS or private status and accepted insurance.`,
    path: `/${ORGANIZATION_TYPE_ROUTES[type]}`,
  });
}

export function providerProfileMetadata(
  provider: Provider,
  primaryOrganization?: Organization,
): Metadata {
  const name = providerDisplayName(provider);
  const role = capitalize(practitionerRole(provider));
  const lead = provider.turkishSpeaking ? `Turkish-speaking ${role}` : role;
  const area = primaryOrganization
    ? areaLabel(primaryOrganization.address)
    : null;

  const facts = [
    primaryOrganization
      ? `${capitalize(careTypeLabel(provider.nhsStatus))} ${practitionerRole(provider)} at ${primaryOrganization.name}, ${area}.`
      : `${capitalize(careTypeLabel(provider.nhsStatus))} ${practitionerRole(provider)}.`,
    `Speaks ${provider.languagesSpoken.map((code) => LANGUAGE_LABELS[code]).join(" and ")}.`,
    provider.registrationBody && provider.registrationNumber
      ? `${provider.registrationBody} ${bareRegistrationNumber(provider.registrationNumber)}.`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return buildMetadata({
    title: area ? `${name} – ${lead} in ${area}` : `${name} – ${lead}`,
    description: `${facts} ${provider.bio}`,
    path: `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`,
  });
}

function careTypeLabel(status: Provider["nhsStatus"]): string {
  return status === "nhs"
    ? "NHS"
    : status === "private"
      ? "private"
      : "NHS and private";
}

export function organizationProfileMetadata(
  organization: Organization,
): Metadata {
  const type = ORGANIZATION_TYPE_LABELS[organization.type];
  const area = areaLabel(organization.address);
  return buildMetadata({
    title: organization.turkishSpeakingStaff
      ? `${organization.name} – Turkish-speaking ${type} in ${area}`
      : `${organization.name} – ${type} in ${area}`,
    description: `${capitalize(careTypeLabel(organization.nhsStatus))} ${type.toLowerCase()} at ${organization.address.line1}, ${organization.address.city} ${organization.address.postcode}. ${organization.description}`,
    path: `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`,
  });
}

export function turkeyReferralMetadata(referral: TurkeyReferral): Metadata {
  const name = [referral.title, referral.name].filter(Boolean).join(" ");
  const where =
    referral.city === "Turkey" ? "Turkey" : `${referral.city}, Turkey`;
  return buildMetadata({
    title: `${name} – ${referral.specialityText} in ${where}`,
    description: `${name}, ${referral.specialityText.toLowerCase()} in ${where}${referral.affiliation ? ` (${referral.affiliation})` : ""}. Recommended by the UK Turkish-speaking community for patients travelling for treatment. Not overseen by UK regulators.`,
    path: `/turkey-doctors/${referral.slug}`,
  });
}

export function pageMetadata(page: Page): Metadata {
  const plainText = page.body
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return buildMetadata({
    title: page.title,
    description: plainText,
    path: `/pages/${page.slug}`,
  });
}
