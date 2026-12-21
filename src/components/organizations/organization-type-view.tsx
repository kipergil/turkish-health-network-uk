import { DirectoryFilters } from "@/components/filters/directory-filters";
import { ListingFooter } from "@/components/listing/listing-footer";
import { ListingShell } from "@/components/listing/listing-shell";
import { OrganizationCard } from "@/components/organizations/organization-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ResultsView } from "@/components/shared/results-view";
import { JsonLd } from "@/components/seo/json-ld";
import type { MapEntry } from "@/components/map/network-map";
import {
  getAllInsurances,
  getAllOrganizations,
  getAllSpecialities,
} from "@/lib/data";
import { getDirectoryEntries } from "@/lib/directory";
import {
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_PLURAL_LABELS,
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
  type OrganizationType,
} from "@/lib/constants/categories";
import { LANGUAGE_CODES } from "@/lib/constants/languages";
import {
  filterOrganizations,
  parseDirectoryFilters,
  type SearchParamsInput,
} from "@/lib/filtering";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t } from "@/lib/i18n/messages";
import { organizationListingFaqs } from "@/lib/listing-faqs";
import {
  organizationProfileScore,
  sortByProfileScore,
} from "@/lib/profile-score";
import { itemListJsonLd } from "@/lib/seo/structured-data";

const INTRO_DETAIL: Record<OrganizationType, string> = {
  clinic:
    "private and NHS clinics, from GP surgeries to dental and specialist practices",
  hospital:
    "NHS and private hospitals where Turkish-speaking clinicians practise",
  pharmacy: "pharmacies where you can ask for advice in Turkish",
};

export async function OrganizationTypeView({
  type,
  searchParams,
}: {
  type: OrganizationType;
  searchParams: SearchParamsInput;
}) {
  const [
    allOrganizations,
    specialities,
    insurances,
    directoryEntries,
    language,
  ] = await Promise.all([
    getAllOrganizations(),
    getAllSpecialities(),
    getAllInsurances(),
    getDirectoryEntries(),
    getCurrentLanguage(),
  ]);
  const organizations = allOrganizations.filter(
    (organization) => organization.type === type,
  );

  const filters = parseDirectoryFilters(searchParams);
  // The fullest profiles come first.
  const filtered = sortByProfileScore(
    filterOrganizations(organizations, filters, specialities, insurances),
    organizationProfileScore,
  );

  const filteredIds = new Set(filtered.map((organization) => organization.id));
  const mapEntries: MapEntry[] = directoryEntries
    .filter(
      (entry): entry is typeof entry & { geo: NonNullable<typeof entry.geo> } =>
        entry.kind === "organization" &&
        filteredIds.has(entry.id) &&
        entry.geo !== undefined,
    )
    .map((entry) => ({
      id: entry.id,
      kind: entry.kind,
      name: entry.name,
      href: entry.href,
      categoryLabel: entry.categoryLabel,
      geo: entry.geo,
    }));

  const pluralLabel = ORGANIZATION_TYPE_PLURAL_LABELS[type];
  const nounPlural = pluralLabel.toLowerCase();
  const basePath = `/${ORGANIZATION_TYPE_ROUTES[type]}`;

  const cityCounts = new Map<string, number>();
  for (const organization of organizations) {
    const city = organization.address.city;
    cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
  }
  const cities = [...cityCounts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );

  const relatedLinks = [
    ...ORGANIZATION_TYPES.filter((other) => other !== type).map((other) => ({
      label: ORGANIZATION_TYPE_PLURAL_LABELS[other],
      href: `/${ORGANIZATION_TYPE_ROUTES[other]}`,
      count: allOrganizations.filter(
        (organization) => organization.type === other,
      ).length,
    })),
    {
      label: "Turkish-speaking doctors",
      href: `/${PROVIDER_CATEGORY_ROUTES.doctor}`,
    },
    {
      label: "Turkish-speaking dentists",
      href: `/${PROVIDER_CATEGORY_ROUTES.dentist}`,
    },
  ];

  const filterProps = {
    language,
    insuranceOptions: insurances.map((i) => ({ slug: i.slug, name: i.name })),
    languageOptions: [...LANGUAGE_CODES],
    cityOptions: cities.map(([city]) => city),
  };

  return (
    <ListingShell
      breadcrumbs={[{ label: pluralLabel }]}
      heading={`${pluralLabel} with Turkish-speaking staff in the UK`}
      intro={`${organizations.length} ${nounPlural} recommended by the Turkish-speaking community: ${INTRO_DETAIL[type]}. Each listing shows the address, opening hours where known, and how to get in touch.`}
      sidebarFilters={
        <DirectoryFilters {...filterProps} layout="sidebar" idPrefix="side" />
      }
      sheetFilters={<DirectoryFilters {...filterProps} idPrefix="sheet" />}
      language={language}
      footer={
        <ListingFooter
          cityHeading={`${pluralLabel} by city`}
          cityLinks={cities.map(([city, count]) => ({
            label: city,
            href: `${basePath}?city=${encodeURIComponent(city)}`,
            count,
          }))}
          relatedHeading="Other sections"
          relatedLinks={relatedLinks}
          faqs={organizationListingFaqs(nounPlural)}
        />
      }
    >
      <JsonLd
        data={itemListJsonLd(
          `${pluralLabel} with Turkish-speaking staff in the UK`,
          filtered.map((organization) => ({
            name: organization.name,
            path: `${basePath}/${organization.slug}`,
          })),
        )}
      />
      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <ResultsView
          mapEntries={mapEntries}
          totalCount={filtered.length}
          toolbar={
            <p className="text-sm font-medium" role="status">
              {`${filtered.length} ${t(filtered.length === 1 ? "results_one" : "results_many", language)}`}
            </p>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
              />
            ))}
          </div>
        </ResultsView>
      )}
    </ListingShell>
  );
}
