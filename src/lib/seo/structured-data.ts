import type { Provider } from "@/lib/schemas/provider";
import type { Organization } from "@/lib/schemas/organization";
import type { Speciality } from "@/lib/schemas/speciality";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";
import { LANGUAGE_LABELS } from "@/lib/constants/languages";
import { SITE_NAME, SITE_URL } from "@/lib/constants/site";
import {
  PROVIDER_CATEGORY_ROUTES,
  ORGANIZATION_TYPE_ROUTES,
} from "@/lib/constants/categories";
import {
  bareRegistrationNumber,
  capitalize,
  practitionerRole,
  providerDisplayName,
} from "@/lib/profile-labels";

type JsonLdObject = Record<string, unknown>;

const ORGANIZATION_SCHEMA_TYPE: Record<Organization["type"], string> = {
  clinic: "MedicalClinic",
  hospital: "Hospital",
  pharmacy: "Pharmacy",
};

/** Drops keys whose value is undefined, null, "" or an empty array. */
function compact(object: JsonLdObject): JsonLdObject {
  return Object.fromEntries(
    Object.entries(object).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== "" &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );
}

function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path}`;
}

/**
 * Homepage-only `WebSite` markup. Google reads `name` from here to pick the
 * site name shown above each search result — without it the name is guessed,
 * and for a site that was first indexed on a `*.vercel.app` URL the guess
 * was the hosting provider.
 */
export function websiteJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "Turkish Health Network UK",
    url: `${SITE_URL}/`,
  };
}

/**
 * The trail shown at the top of a page, as markup. Search results then show
 * "Doctors › Gynaecology" in place of the raw URL. The last crumb is the
 * page itself, which needs no link.
 */
export function breadcrumbJsonLd(
  items: readonly { label: string; href?: string }[],
): JsonLdObject {
  const trail = [{ label: "Home", href: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) =>
      compact({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item:
          item.href && index !== trail.length - 1
            ? absoluteUrl(item.href)
            : undefined,
      }),
    ),
  };
}

/** A listing page's entries, in the order shown. */
export function itemListJsonLd(
  name: string,
  items: readonly { name: string; path: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

function postalAddress(address: Organization["address"]): JsonLdObject {
  return compact({
    "@type": "PostalAddress",
    streetAddress: [address.line1, address.line2].filter(Boolean).join(", "),
    addressLocality: address.city,
    postalCode: address.postcode,
    addressRegion: address.region,
    addressCountry: "GB",
  });
}

function openingHoursSpecification(organization: Organization) {
  return organization.openingHours
    .filter((entry) => !entry.closed && entry.opens && entry.closes)
    .map((entry) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${entry.day.charAt(0).toUpperCase()}${entry.day.slice(1)}`,
      opens: entry.opens,
      closes: entry.closes,
    }));
}

function organizationUrl(organization: Organization): string {
  return `${SITE_URL}/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;
}

export function organizationJsonLd(organization: Organization): JsonLdObject {
  return compact({
    "@context": "https://schema.org",
    "@type": ORGANIZATION_SCHEMA_TYPE[organization.type],
    name: organization.name,
    description: organization.description,
    url: organizationUrl(organization),
    image: organization.images[0],
    telephone: organization.contact.phone,
    email: organization.contact.email,
    sameAs: [
      organization.contact.website,
      organization.contact.instagram,
    ].filter(Boolean),
    address: postalAddress(organization.address),
    geo: {
      "@type": "GeoCoordinates",
      latitude: organization.geo.lat,
      longitude: organization.geo.lng,
    },
    openingHoursSpecification: openingHoursSpecification(organization),
    availableLanguage: organization.languagesSpoken.map(
      (code) => LANGUAGE_LABELS[code],
    ),
  });
}

/**
 * Doctors and dentists are described as `Physician` / `Dentist`, the types
 * search engines associate with a practitioner you can visit: they carry
 * an address, phone and speciality. Schema.org has no equivalent for
 * psychologists, physiotherapists or dietitians, so those stay a `Person`
 * with an occupation. Both forms name the regulator registration, the one
 * fact a reader can check for themselves.
 */
export function providerJsonLd(
  provider: Provider,
  specialities: Speciality[],
  organizations: Organization[],
): JsonLdObject {
  const name = providerDisplayName(provider);
  const url = `${SITE_URL}/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
  const primary = organizations[0];
  const telephone = provider.contact.phone ?? primary?.contact.phone;
  const languages = provider.languagesSpoken.map(
    (code) => LANGUAGE_LABELS[code],
  );
  const sameAs = [provider.contact.website, provider.contact.instagram].filter(
    Boolean,
  );
  const identifier =
    provider.registrationBody && provider.registrationNumber
      ? {
          "@type": "PropertyValue",
          propertyID: `${provider.registrationBody} registration number`,
          value: bareRegistrationNumber(provider.registrationNumber),
        }
      : undefined;
  const workplaces = organizations.map((organization) => ({
    "@type": ORGANIZATION_SCHEMA_TYPE[organization.type],
    name: organization.name,
    url: organizationUrl(organization),
  }));

  if (provider.category === "doctor" || provider.category === "dentist") {
    return compact({
      "@context": "https://schema.org",
      "@type": provider.category === "doctor" ? "Physician" : "Dentist",
      name,
      description: provider.bio,
      url,
      image: provider.photoUrl,
      telephone,
      medicalSpecialty: specialities.map((speciality) => speciality.name),
      availableLanguage: languages,
      address: primary ? postalAddress(primary.address) : undefined,
      geo: primary
        ? {
            "@type": "GeoCoordinates",
            latitude: primary.geo.lat,
            longitude: primary.geo.lng,
          }
        : undefined,
      identifier,
      memberOf: workplaces,
      sameAs,
    });
  }

  return compact({
    "@context": "https://schema.org",
    "@type": "Person",
    name,
    jobTitle: capitalize(practitionerRole(provider)),
    description: provider.bio,
    url,
    image: provider.photoUrl,
    telephone,
    knowsLanguage: languages,
    knowsAbout: specialities.map((speciality) => speciality.name),
    address: primary ? postalAddress(primary.address) : undefined,
    identifier,
    worksFor: workplaces,
    sameAs,
  });
}

/**
 * Turkey referrals stay a plain `Person` / `MedicalOrganization`: they are
 * outside UK regulation, so nothing here should read as a UK practice.
 */
export function turkeyReferralJsonLd(referral: TurkeyReferral): JsonLdObject {
  const name = [referral.title, referral.name].filter(Boolean).join(" ");
  const address = {
    "@type": "PostalAddress",
    addressLocality: referral.city === "Turkey" ? undefined : referral.city,
    addressCountry: "TR",
  };
  const shared = {
    name,
    url: `${SITE_URL}/turkey-doctors/${referral.slug}`,
    description: referral.notes,
    image: referral.photoUrl,
    telephone: referral.phone,
    address: compact(address),
    sameAs: [referral.website, referral.instagram].filter(Boolean),
  };
  if (referral.kind === "clinic") {
    return compact({
      "@context": "https://schema.org",
      "@type": "MedicalOrganization",
      ...shared,
      medicalSpecialty: referral.specialityText,
    });
  }
  return compact({
    "@context": "https://schema.org",
    "@type": "Person",
    ...shared,
    jobTitle: referral.specialityText,
    worksFor: referral.affiliation
      ? { "@type": "Organization", name: referral.affiliation }
      : undefined,
  });
}
