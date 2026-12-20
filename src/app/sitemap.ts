import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants/site";
import {
  PROVIDER_CATEGORIES,
  PROVIDER_CATEGORY_ROUTES,
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_ROUTES,
} from "@/lib/constants/categories";
import {
  getAllInsurances,
  getAllOrganizations,
  getAllProviders,
  getAllTurkeyReferrals,
  getPublishedPages,
} from "@/lib/data";

/** Latest `updatedAt` in a set of records, or undefined when it is empty. */
function latest(items: readonly { updatedAt: string }[]): string | undefined {
  return items.reduce<string | undefined>(
    (max, item) => (!max || item.updatedAt > max ? item.updatedAt : max),
    undefined,
  );
}

/**
 * Every page that should be found through search. Account pages and the
 * on-site search are left out on purpose (they are also marked noindex).
 * Listing pages carry the date of their most recently changed entry, so a
 * crawler can tell when one is worth revisiting.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [providers, organizations, insurances, pages, referrals] =
    await Promise.all([
      getAllProviders(),
      getAllOrganizations(),
      getAllInsurances(),
      getPublishedPages(),
      getAllTurkeyReferrals(),
    ]);

  const everything = latest([...providers, ...organizations]);
  const doctors = providers.filter(
    (provider) => provider.category === "doctor",
  );

  const entry = (
    path: string,
    lastModified: string | undefined,
    priority: number,
    changeFrequency: "weekly" | "monthly" = "weekly",
  ): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
  });

  return [
    entry("", everything, 1),
    ...PROVIDER_CATEGORIES.map((category) =>
      entry(
        `/${PROVIDER_CATEGORY_ROUTES[category]}`,
        latest(providers.filter((provider) => provider.category === category)),
        0.8,
      ),
    ),
    ...ORGANIZATION_TYPES.map((type) =>
      entry(
        `/${ORGANIZATION_TYPE_ROUTES[type]}`,
        latest(
          organizations.filter((organization) => organization.type === type),
        ),
        0.8,
      ),
    ),
    entry("/nhs-doctors", latest(doctors), 0.7),
    entry("/psychiatrists", latest(doctors), 0.7),
    entry("/gynaecologists", latest(doctors), 0.7),
    entry("/turkey-doctors", undefined, 0.7),
    entry("/map", everything, 0.6),
    entry("/insurance", undefined, 0.6, "monthly"),
    entry("/about", undefined, 0.4, "monthly"),
    entry("/terms", undefined, 0.2, "monthly"),
    entry("/privacy", undefined, 0.2, "monthly"),
    ...providers.map((provider) =>
      entry(
        `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`,
        provider.updatedAt,
        0.6,
        "monthly",
      ),
    ),
    ...organizations.map((organization) =>
      entry(
        `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`,
        organization.updatedAt,
        0.6,
        "monthly",
      ),
    ),
    ...referrals.map((referral) =>
      entry(`/turkey-doctors/${referral.slug}`, undefined, 0.5, "monthly"),
    ),
    ...insurances.map((insurance) =>
      entry(`/insurance/${insurance.slug}`, undefined, 0.5, "monthly"),
    ),
    ...pages.map((page) =>
      entry(`/pages/${page.slug}`, page.updatedAt, 0.5, "monthly"),
    ),
  ];
}
