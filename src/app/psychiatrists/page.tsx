import type { Metadata } from "next";
import { ProviderListing } from "@/components/providers/provider-listing";
import { getPsychiatrists, getSpecialitiesByCategory } from "@/lib/data";
import type { SearchParamsInput } from "@/lib/filtering";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "Turkish-speaking Psychiatrists in the UK",
  description:
    "Find psychiatrists who consult in Turkish across the UK, with NHS or private status, where they practise and how to book.",
  path: "/psychiatrists",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const [providers, specialities] = await Promise.all([
    getPsychiatrists(),
    getSpecialitiesByCategory("doctor"),
  ]);
  return (
    <ProviderListing
      providers={providers}
      specialities={specialities}
      basePath="/psychiatrists"
      breadcrumbLabel="Psychiatrists"
      heading="Turkish-speaking psychiatrists in the UK"
      intro="Doctors who specialise in psychiatry: diagnosis, medication and psychiatric care. For talking therapy without medication, see the psychologists section."
      nounPlural="psychiatrists"
      searchParams={await searchParams}
    />
  );
}
