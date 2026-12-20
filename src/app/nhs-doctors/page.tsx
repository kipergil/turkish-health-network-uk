import type { Metadata } from "next";
import { ProviderListing } from "@/components/providers/provider-listing";
import { getNhsDoctors, getSpecialitiesByCategory } from "@/lib/data";
import type { SearchParamsInput } from "@/lib/filtering";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "Turkish-speaking NHS Doctors in the UK",
  description:
    "Find doctors who consult in Turkish and see NHS patients across the UK. See where they practise and how to get in touch.",
  path: "/nhs-doctors",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const [providers, specialities] = await Promise.all([
    getNhsDoctors(),
    getSpecialitiesByCategory("doctor"),
  ]);
  return (
    <ProviderListing
      providers={providers}
      specialities={specialities}
      basePath="/nhs-doctors"
      breadcrumbLabel="NHS Doctors"
      heading="Turkish-speaking NHS doctors in the UK"
      intro="Doctors recommended by the Turkish-speaking community who see NHS patients, either only on the NHS or alongside private appointments."
      nounPlural="NHS doctors"
      searchParams={await searchParams}
    />
  );
}
