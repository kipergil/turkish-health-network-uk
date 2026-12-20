import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtSign, Globe, Phone, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuickFacts, type QuickFact } from "@/components/profile/quick-facts";
import { RelatedProfiles } from "@/components/profile/related-profiles";
import { JsonLd } from "@/components/seo/json-ld";
import { BackButton } from "@/components/shared/back-button";
import { DirectusEditLink } from "@/components/shared/directus-edit-link";
import { GoogleSearchLink } from "@/components/shared/google-search-link";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { ProfilePhoto } from "@/components/shared/profile-photo";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import { isAdmin } from "@/lib/admin";
import { TURKEY_REFERRAL_KIND_LABELS } from "@/lib/constants/turkey-referrals";
import { getAllTurkeyReferrals, getTurkeyReferralBySlug } from "@/lib/data";
import { directusItemAdminUrl } from "@/lib/directus/admin-url";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t } from "@/lib/i18n/messages";
import { initialsFor } from "@/lib/initials";
import { telHref } from "@/lib/phone";
import { turkeyReferralMetadata } from "@/lib/seo/page-metadata";
import { turkeyReferralJsonLd } from "@/lib/seo/structured-data";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";

const LIST_PATH = "/turkey-doctors";

function displayName(referral: TurkeyReferral): string {
  return [referral.title, referral.name].filter(Boolean).join(" ");
}

function placeLabel(referral: TurkeyReferral): string {
  return referral.city === "Turkey" ? "Turkey" : `${referral.city}, Turkey`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const referral = await getTurkeyReferralBySlug(slug);
  if (!referral) notFound();
  return turkeyReferralMetadata(referral);
}

export default async function TurkeyReferralPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [referral, all, canEditInDirectus, language] = await Promise.all([
    getTurkeyReferralBySlug(slug),
    getAllTurkeyReferrals(),
    isAdmin(),
    getCurrentLanguage(),
  ]);
  if (!referral) notFound();

  const name = displayName(referral);
  const place = placeLabel(referral);
  const directusEditUrl = canEditInDirectus
    ? directusItemAdminUrl("turkey_referrals", referral.id)
    : null;

  const facts: QuickFact[] = [
    { label: "Speciality", value: referral.specialityText },
    { label: "Based in", value: place },
    { label: "Listed as", value: TURKEY_REFERRAL_KIND_LABELS[referral.kind] },
  ];
  if (referral.affiliation) {
    facts.push({ label: "Works at", value: referral.affiliation });
  }

  // Same field first ("Gynaecology (endometriosis)" counts as gynaecology),
  // then others in the same city.
  const field = (text: string) =>
    (text.split(" (")[0] ?? text).trim().toLowerCase();
  const sameField = (other: TurkeyReferral) =>
    field(other.specialityText) === field(referral.specialityText);
  const others = all.filter((other) => other.id !== referral.id);
  const related = [
    ...others.filter(sameField),
    ...others.filter(
      (other) =>
        !sameField(other) &&
        other.city === referral.city &&
        referral.city !== "Turkey",
    ),
  ]
    .slice(0, 3)
    .map((other) => ({
      href: `${LIST_PATH}/${other.slug}`,
      name: displayName(other),
      detail: `${other.specialityText} · ${other.city}`,
    }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <JsonLd data={turkeyReferralJsonLd(referral)} />
      <BackButton fallbackHref={LIST_PATH} language={language} />
      <PageBreadcrumbs
        items={[
          { label: "Recommended in Turkey", href: LIST_PATH },
          { label: name },
        ]}
      />

      <header className="mt-4 flex flex-col items-start gap-5 sm:flex-row">
        <ProfilePhoto
          src={referral.photoUrl}
          alt={name}
          initials={initialsFor(referral.name)}
          sizePx={128}
          variant={referral.kind === "clinic" ? "logo" : "portrait"}
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {name}
          </h1>
          <p className="text-muted-foreground mt-1 text-base sm:text-lg">
            {referral.specialityText} in {place}
          </p>
          {referral.verified ? (
            <p className="mt-3">
              <VerifiedStamp language={language} />
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {referral.phone ? (
              <Button asChild size="lg">
                <a href={telHref(referral.phone)}>
                  <Phone aria-hidden="true" />
                  <span className="tabular-nums">{referral.phone}</span>
                </a>
              </Button>
            ) : null}
            {referral.website ? (
              <Button asChild variant="outline" size="lg">
                <a
                  href={referral.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe aria-hidden="true" />
                  {t("contact_website", language)}
                </a>
              </Button>
            ) : null}
            {referral.instagram ? (
              <Button asChild variant="outline" size="lg">
                <a
                  href={referral.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <AtSign aria-hidden="true" />
                  {t("contact_instagram", language)}
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      <QuickFacts facts={facts} />

      <div
        role="note"
        className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
      >
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-medium">Based in Turkey, not the UK.</p>
          <p className="mt-1">
            {name} is not registered with UK regulators (the GMC, GDC or CQC),
            and UK consumer protections do not apply to treatment abroad.{" "}
            {referral.verified
              ? "The details here were cross-checked online; that is not an endorsement."
              : "This entry comes from a community recommendation and has not been independently checked."}{" "}
            Confirm credentials yourself before travelling for treatment.
          </p>
        </div>
      </div>

      {referral.notes ? (
        <section aria-labelledby="notes-heading" className="mt-8">
          <h2 id="notes-heading" className="text-xl font-semibold">
            What the community says
          </h2>
          <p className="text-muted-foreground mt-2 max-w-prose text-base">
            {referral.notes}
          </p>
        </section>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <GoogleSearchLink
          query={[
            name,
            referral.city === "Turkey" ? null : referral.city,
            "Turkey",
          ]
            .filter(Boolean)
            .join(" ")}
        />
        {directusEditUrl ? <DirectusEditLink href={directusEditUrl} /> : null}
      </div>

      <div className="mt-10">
        <RelatedProfiles
          heading="Others recommended in Turkey"
          profiles={related}
          moreHref={LIST_PATH}
          moreLabel={`See all ${all.length} recommendations`}
        />
      </div>
    </div>
  );
}
