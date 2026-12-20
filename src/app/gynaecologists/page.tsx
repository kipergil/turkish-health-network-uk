import type { Metadata } from "next";
import { ProviderListing } from "@/components/providers/provider-listing";
import { getGynaecologists, getSpecialitiesByCategory } from "@/lib/data";
import type { SearchParamsInput } from "@/lib/filtering";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "Turkish-speaking Gynaecologists in the UK",
  description:
    "Find gynaecologists who consult in Turkish across the UK, with NHS or private status, where they practise and how to book.",
  path: "/gynaecologists",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const [providers, specialities] = await Promise.all([
    getGynaecologists(),
    getSpecialitiesByCategory("doctor"),
  ]);
  return (
    <ProviderListing
      providers={providers}
      specialities={specialities}
      basePath="/gynaecologists"
      breadcrumbLabel="Gynaecologists"
      heading="Turkish-speaking gynaecologists in the UK"
      intro="Doctors who specialise in gynaecology and women's health, including pregnancy scans, fertility and menopause care."
      nounPlural="gynaecologists"
      searchParams={await searchParams}
    />
  );
}
