import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  FilePlus,
  MapPinned,
  Search as SearchIcon,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { KofiSupportBanner } from "@/components/shared/kofi-support-banner";
import { HomeHero } from "@/components/home/home-hero";
import { ProviderCard } from "@/components/providers/provider-card";
import { OrganizationCard } from "@/components/organizations/organization-card";
import {
  DIRECTORY_NAV_ITEMS,
  GYNAECOLOGISTS_NAV_ITEM,
  NHS_DOCTORS_NAV_ITEM,
  PSYCHIATRISTS_NAV_ITEM,
  TURKEY_REFERRALS_NAV_ITEM,
} from "@/lib/constants/nav";
import {
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORIES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/constants/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo/page-metadata";
import { websiteJsonLd } from "@/lib/seo/structured-data";
import {
  getAllOrganizations,
  getAllProviders,
  getAllSpecialities,
  getAllTurkeyReferrals,
  getFeaturedOrganizations,
  getFeaturedProviders,
  getGynaecologists,
  getNhsDoctors,
  getPsychiatrists,
  getSpecialitiesByIds,
} from "@/lib/data";

export const metadata: Metadata = {
  ...buildMetadata({
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  // The root layout's title template only applies to child segments, so the
  // homepage sets the full title itself to keep the site name in it.
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
};

export default async function HomePage() {
  const [
    providers,
    organizations,
    featuredProviders,
    featuredOrganizations,
    specialities,
    nhsDoctors,
    psychiatrists,
    gynaecologists,
    turkeyReferrals,
  ] = await Promise.all([
    getAllProviders(),
    getAllOrganizations(),
    getFeaturedProviders(3),
    getFeaturedOrganizations(3),
    getAllSpecialities(),
    getNhsDoctors(),
    getPsychiatrists(),
    getGynaecologists(),
    getAllTurkeyReferrals(),
  ]);

  const specialityByProvider = await Promise.all(
    featuredProviders.map(
      async (provider) =>
        [
          provider.id,
          await getSpecialitiesByIds(provider.specialityIds),
        ] as const,
    ),
  );
  const specialitiesById = new Map(specialityByProvider);

  const cities = new Set(
    organizations.map((organization) => organization.address.city),
  );

  // How many entries sit behind each section of the directory.
  const countByHref = new Map<string, number>([
    ...PROVIDER_CATEGORIES.map(
      (category) =>
        [
          `/${PROVIDER_CATEGORY_ROUTES[category]}`,
          providers.filter((provider) => provider.category === category).length,
        ] as const,
    ),
    ...ORGANIZATION_TYPES.map(
      (type) =>
        [
          `/${ORGANIZATION_TYPE_ROUTES[type]}`,
          organizations.filter((organization) => organization.type === type)
            .length,
        ] as const,
    ),
    [NHS_DOCTORS_NAV_ITEM.href, nhsDoctors.length],
    [PSYCHIATRISTS_NAV_ITEM.href, psychiatrists.length],
    [GYNAECOLOGISTS_NAV_ITEM.href, gynaecologists.length],
    [TURKEY_REFERRALS_NAV_ITEM.href, turkeyReferrals.length],
  ]);

  // The specialities with the most practitioners, each linking to the
  // category page where most of them are listed.
  const specialityLinks = specialities
    .map((speciality) => {
      const matching = providers.filter((provider) =>
        provider.specialityIds.includes(speciality.id),
      );
      const category = PROVIDER_CATEGORIES.map((candidate) => ({
        candidate,
        count: matching.filter((provider) => provider.category === candidate)
          .length,
      })).sort((a, b) => b.count - a.count)[0];
      return { speciality, category };
    })
    .filter(
      (entry): entry is typeof entry & { category: { count: number } } =>
        entry.category !== undefined && entry.category.count > 0,
    )
    .sort(
      (a, b) =>
        b.category.count - a.category.count ||
        a.speciality.name.localeCompare(b.speciality.name),
    )
    .slice(0, 6)
    .map(({ speciality, category }) => ({
      label: speciality.name,
      href: `/${PROVIDER_CATEGORY_ROUTES[category.candidate]}?speciality=${speciality.slug}`,
      count: category.count,
    }));

  return (
    <div>
      <JsonLd data={websiteJsonLd()} />
      <HomeHero
        practitionerCount={providers.length}
        placeCount={organizations.length}
        cityCount={cities.size}
        countByHref={countByHref}
        specialityLinks={specialityLinks}
      />

      <section
        aria-labelledby="browse-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:hidden"
      >
        <p className="text-stamp text-xs font-semibold tracking-wide uppercase">
          Directory
        </p>
        <h2
          id="browse-heading"
          className="mt-1 text-xl font-semibold sm:text-2xl"
        >
          Browse by category
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {DIRECTORY_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group border-border bg-card hover:border-primary/40 focus-visible:ring-ring/50 flex flex-col gap-3 rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
            >
              <span className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex size-10 items-center justify-center rounded-lg transition-colors">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="flex items-center justify-between gap-1 text-base leading-snug font-semibold">
                  {item.label}
                  <ArrowRight
                    className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-muted-foreground text-sm leading-snug text-pretty">
                  {item.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featuredProviders.length > 0 && (
        <section
          aria-labelledby="featured-providers-heading"
          className="border-border bg-muted/40 border-t"
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
            <p className="text-stamp text-xs font-semibold tracking-wide uppercase">
              Featured
            </p>
            <h2
              id="featured-providers-heading"
              className="mt-1 text-xl font-semibold sm:text-2xl"
            >
              Featured practitioners
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProviders.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  specialities={specialitiesById.get(provider.id) ?? []}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {featuredOrganizations.length > 0 && (
        <section
          aria-labelledby="featured-organizations-heading"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
        >
          <p className="text-stamp text-xs font-semibold tracking-wide uppercase">
            Featured
          </p>
          <h2
            id="featured-organizations-heading"
            className="mt-1 text-xl font-semibold sm:text-2xl"
          >
            Featured clinics &amp; hospitals
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredOrganizations.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
              />
            ))}
          </div>
        </section>
      )}

      <section
        aria-labelledby="explore-heading"
        className="border-border bg-muted/40 border-t"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <p className="text-stamp text-xs font-semibold tracking-wide uppercase">
            Tools
          </p>
          <h2
            id="explore-heading"
            className="mt-1 text-xl font-semibold sm:text-2xl"
          >
            Explore the network
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/map"
              className="group border-border bg-card hover:border-primary/40 focus-visible:ring-ring/50 flex flex-col justify-between rounded-xl border p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
            >
              <div>
                <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-lg">
                  <MapPinned className="size-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base leading-snug font-semibold">
                  Explore the map
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  See every provider and organization plotted across the UK.
                </p>
              </div>
              <span className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-medium">
                Open map{" "}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              href="/search"
              className="group border-border bg-card hover:border-primary/40 focus-visible:ring-ring/50 flex flex-col justify-between rounded-xl border p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
            >
              <div>
                <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-lg">
                  <SearchIcon className="size-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base leading-snug font-semibold">
                  Search the whole network
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  Search by name, speciality, city or language.
                </p>
              </div>
              <span className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-medium">
                Start searching{" "}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="suggest-heading"
        className="border-border bg-primary/5 border-t"
      >
        <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6 sm:py-16">
          <span className="border-stamp/30 bg-stamp/10 text-stamp mx-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium">
            <Users className="size-3.5" aria-hidden="true" />
            Community-maintained
          </span>
          <h2
            id="suggest-heading"
            className="mt-4 text-xl font-semibold tracking-tight text-balance sm:text-2xl"
          >
            Help grow the network
          </h2>
          <p className="text-muted-foreground mt-3">
            This directory only works because people who&apos;ve found a good
            Turkish-speaking doctor, dentist, psychologist, clinic or pharmacy
            share it with the rest of the community. Know one we&apos;re
            missing?
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/suggest">
              <FilePlus aria-hidden="true" />
              Suggest a listing
            </Link>
          </Button>
        </div>
      </section>

      <KofiSupportBanner />
    </div>
  );
}
