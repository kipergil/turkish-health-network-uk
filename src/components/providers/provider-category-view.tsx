import { ProviderListing } from "@/components/providers/provider-listing";
import { getProvidersByCategory, getSpecialitiesByCategory } from "@/lib/data";
import {
  PROVIDER_CATEGORY_PLURAL_LABELS,
  PROVIDER_CATEGORY_ROUTES,
  type ProviderCategory,
} from "@/lib/constants/categories";
import type { SearchParamsInput } from "@/lib/filtering";

const INTRO_DETAIL: Record<ProviderCategory, string> = {
  doctor: "from GPs to hospital consultants",
  dentist: "for check-ups, orthodontics, implants and emergencies",
  psychologist:
    "offering therapy and counselling for adults, children and families",
  physiotherapist: "for injuries, pain and recovery after surgery",
  dietitian: "for weight, diabetes and everyday nutrition",
};

export async function ProviderCategoryView({
  category,
  searchParams,
}: {
  category: ProviderCategory;
  searchParams: SearchParamsInput;
}) {
  const [providers, specialities] = await Promise.all([
    getProvidersByCategory(category),
    getSpecialitiesByCategory(category),
  ]);
  const plural = PROVIDER_CATEGORY_PLURAL_LABELS[category];
  const nounPlural = plural.toLowerCase();

  return (
    <ProviderListing
      providers={providers}
      specialities={specialities}
      basePath={`/${PROVIDER_CATEGORY_ROUTES[category]}`}
      breadcrumbLabel={plural}
      heading={`Turkish-speaking ${nounPlural} in the UK`}
      intro={`${providers.length} ${nounPlural} recommended by the Turkish-speaking community, ${INTRO_DETAIL[category]}. Each profile shows where they practise, whether they see NHS or private patients, and how to get in touch.`}
      nounPlural={nounPlural}
      searchParams={searchParams}
    />
  );
}
