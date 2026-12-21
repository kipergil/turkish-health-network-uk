import { DirectoryFilters } from "@/components/filters/directory-filters";
import { SortSelect } from "@/components/filters/sort-select";
import { ListingFooter } from "@/components/listing/listing-footer";
import { ListingShell } from "@/components/listing/listing-shell";
import {
  QuickLinkChips,
  type QuickLink,
} from "@/components/listing/quick-link-chips";
import { ProviderCard } from "@/components/providers/provider-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ResultsView } from "@/components/shared/results-view";
import { JsonLd } from "@/components/seo/json-ld";
import type { MapEntry } from "@/components/map/network-map";
import {
  getAllInsurances,
  getAllOrganizations,
  getAllProviders,
  getSpecialitiesByIds,
} from "@/lib/data";
import { getDirectoryEntries } from "@/lib/directory";
import {
  ORGANIZATION_TYPE_PLURAL_LABELS,
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORIES,
  PROVIDER_CATEGORY_PLURAL_LABELS,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import { LANGUAGE_CODES } from "@/lib/constants/languages";
import {
  filterProviders,
  parseDirectoryFilters,
  sortProviders,
  PROVIDER_SORT_UI_OPTIONS,
  type SearchParamsInput,
} from "@/lib/filtering";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t } from "@/lib/i18n/messages";
import { providerListingFaqs } from "@/lib/listing-faqs";
import { providerDisplayName } from "@/lib/profile-labels";
import { providerProfileScore, sortByProfileScore } from "@/lib/profile-score";
import { itemListJsonLd } from "@/lib/seo/structured-data";
import type { Provider } from "@/lib/schemas/provider";
import type { Speciality } from "@/lib/schemas/speciality";

/** The listing's own URL with one query parameter set or removed. */
function hrefWith(
  basePath: string,
  searchParams: SearchParamsInput,
  key: string,
  value: string | undefined,
): string {
  const params = new URLSearchParams();
  for (const [name, raw] of Object.entries(searchParams)) {
    const first = Array.isArray(raw) ? raw[0] : raw;
    if (first && name !== key) params.set(name, first);
  }
  if (value) params.set(key, value);
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/**
 * A practitioner listing: the category pages (Doctors, Dentists, …) and the
 * narrower views built on them (NHS doctors, psychiatrists, gynaecologists)
 * all render through here, differing only in which providers they pass in
 * and how they describe themselves.
 */
export async function ProviderListing({
  providers,
  specialities,
  basePath,
  breadcrumbLabel,
  heading,
  intro,
  nounPlural,
  searchParams,
}: {
  /** Everyone this page can show, before the visitor's filters. */
  providers: Provider[];
  /** Specialities offered as quick links and in the filter panel. */
  specialities: Speciality[];
  basePath: string;
  breadcrumbLabel: string;
  heading: string;
  intro: string;
  /** Lower-case plural used in running copy, e.g. "doctors". */
  nounPlural: string;
  searchParams: SearchParamsInput;
}) {
  const [insurances, directoryEntries, organizations, allProviders, language] =
    await Promise.all([
      getAllInsurances(),
      getDirectoryEntries(),
      getAllOrganizations(),
      getAllProviders(),
      getCurrentLanguage(),
    ]);

  const organizationById = new Map(
    organizations.map((organization) => [organization.id, organization]),
  );
  const primaryOrganizationOf = (provider: Provider) =>
    provider.organizationIds
      .map((id) => organizationById.get(id))
      .find((organization) => organization !== undefined);
  const cityOf = (provider: Provider) =>
    primaryOrganizationOf(provider)?.address.city;

  const filters = parseDirectoryFilters(searchParams);
  const filtered = filterProviders(
    providers,
    filters,
    specialities,
    insurances,
    cityOf,
  );

  const specialitiesById = new Map(
    await Promise.all(
      filtered.map(
        async (provider) =>
          [
            provider.id,
            await getSpecialitiesByIds(provider.specialityIds),
          ] as const,
      ),
    ),
  );
  // With no sort chosen, the fullest profiles come first.
  const sorted = filters.sort
    ? sortProviders(filtered, filters.sort, specialitiesById)
    : sortByProfileScore(filtered, (provider) =>
        providerProfileScore(provider, primaryOrganizationOf(provider)),
      );

  const filteredIds = new Set(filtered.map((provider) => provider.id));
  const mapEntries: MapEntry[] = directoryEntries
    .filter(
      (entry): entry is typeof entry & { geo: NonNullable<typeof entry.geo> } =>
        entry.kind === "provider" &&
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

  // Quick links and city links count against the whole page, not the
  // current filter, so the numbers stay put as the visitor narrows down.
  const specialityLinks: QuickLink[] = specialities
    .map((speciality) => ({
      label: speciality.name,
      href: hrefWith(basePath, searchParams, "speciality", speciality.slug),
      count: providers.filter((provider) =>
        provider.specialityIds.includes(speciality.id),
      ).length,
      active: filters.specialitySlug === speciality.slug,
    }))
    .filter((link) => link.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const quickLinks: QuickLink[] = [
    {
      label: "All",
      href: hrefWith(basePath, searchParams, "speciality", undefined),
      count: providers.length,
      active: !filters.specialitySlug,
    },
    ...specialityLinks,
  ];

  const cityCounts = new Map<string, number>();
  for (const provider of providers) {
    const city = cityOf(provider);
    if (city) cityCounts.set(city, (cityCounts.get(city) ?? 0) + 1);
  }
  const cities = [...cityCounts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );

  const relatedLinks = [
    ...PROVIDER_CATEGORIES.map((category) => ({
      label: `Turkish-speaking ${PROVIDER_CATEGORY_PLURAL_LABELS[category].toLowerCase()}`,
      href: `/${PROVIDER_CATEGORY_ROUTES[category]}`,
      count: allProviders.filter((provider) => provider.category === category)
        .length,
    })),
    {
      label: ORGANIZATION_TYPE_PLURAL_LABELS.clinic,
      href: `/${ORGANIZATION_TYPE_ROUTES.clinic}`,
      count: organizations.filter(
        (organization) => organization.type === "clinic",
      ).length,
    },
  ].filter((link) => link.href !== basePath && link.count > 0);

  const lastUpdated = providers.reduce(
    (latest, provider) =>
      provider.updatedAt > latest ? provider.updatedAt : latest,
    "",
  );

  const filterProps = {
    language,
    // Only specialities someone on this page actually has, so no option
    // leads to an empty list.
    specialityOptions: specialities
      .filter((speciality) =>
        providers.some((provider) =>
          provider.specialityIds.includes(speciality.id),
        ),
      )
      .map((s) => ({ slug: s.slug, name: s.name })),
    insuranceOptions: insurances.map((i) => ({ slug: i.slug, name: i.name })),
    languageOptions: [...LANGUAGE_CODES],
    cityOptions: cities.map(([city]) => city),
  };

  return (
    <ListingShell
      breadcrumbs={[{ label: breadcrumbLabel }]}
      heading={heading}
      intro={
        <>
          {intro}
          {lastUpdated ? ` Last updated ${formatDate(lastUpdated)}.` : ""}
        </>
      }
      quickLinks={
        <QuickLinkChips label="Browse by speciality" links={quickLinks} />
      }
      sidebarFilters={
        <DirectoryFilters {...filterProps} layout="sidebar" idPrefix="side" />
      }
      sheetFilters={<DirectoryFilters {...filterProps} idPrefix="sheet" />}
      language={language}
      footer={
        <ListingFooter
          cityHeading={`${breadcrumbLabel} by city`}
          cityLinks={cities.map(([city, count]) => ({
            label: city,
            href: `${basePath}?city=${encodeURIComponent(city)}`,
            count,
          }))}
          relatedHeading="Other sections"
          relatedLinks={relatedLinks}
          faqs={providerListingFaqs(nounPlural)}
        />
      }
    >
      <JsonLd
        data={itemListJsonLd(
          heading,
          sorted.map((provider) => ({
            name: providerDisplayName(provider),
            path: `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`,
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
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-sm font-medium" role="status">
                {`${filtered.length} ${t(filtered.length === 1 ? "results_one" : "results_many", language)}`}
              </p>
              <SortSelect
                options={PROVIDER_SORT_UI_OPTIONS}
                language={language}
              />
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sorted.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                specialities={specialitiesById.get(provider.id) ?? []}
              />
            ))}
          </div>
        </ResultsView>
      )}
    </ListingShell>
  );
}
