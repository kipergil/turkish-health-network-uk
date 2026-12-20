import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/page-metadata";
import { SearchExperience } from "@/components/search/search-experience";
import { getDirectoryEntries } from "@/lib/directory";
import { getAllTurkeyReferrals } from "@/lib/data";
import { getCurrentLanguage } from "@/lib/i18n/current-language";

export const metadata: Metadata = buildMetadata({
  title: "Search",
  description:
    "Search the whole Turkish Health UK directory of doctors, dentists, psychologists, physiotherapists, dietitians, clinics, hospitals and pharmacies, plus recommended doctors and clinics in Turkey.",
  path: "/search",
  index: false,
});

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [entries, turkeyReferrals, language] = await Promise.all([
    getDirectoryEntries(),
    getAllTurkeyReferrals(),
    getCurrentLanguage(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Search the network
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        Search across every doctor, dentist, psychologist, physiotherapist,
        dietitian, clinic, hospital and pharmacy in the network, plus
        recommended doctors and clinics in Turkey.
      </p>
      <div className="mt-6">
        <SearchExperience
          entries={entries}
          turkeyReferrals={turkeyReferrals}
          initialQuery={q ?? ""}
          language={language}
        />
      </div>
    </div>
  );
}
