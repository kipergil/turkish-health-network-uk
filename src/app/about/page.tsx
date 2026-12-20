import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/page-metadata";
import {
  Coffee,
  HeartPulse,
  Languages,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { KOFI_URL, SITE_NAME } from "@/lib/constants/site";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "About Turkish Health UK — a community-maintained, open-source directory of Turkish-speaking healthcare across the United Kingdom.",
  path: "/about",
});

const VALUES = [
  {
    icon: Languages,
    title: "Language first",
    description:
      "Every listing records the languages spoken, so patients can find care they can describe their symptoms in.",
  },
  {
    icon: ShieldCheck,
    title: "NHS and private, clearly labelled",
    description:
      "We show whether a provider is NHS, private, or both, along with which insurers and cash plans they accept.",
  },
  {
    icon: MapPinned,
    title: "Built for the whole UK",
    description:
      "Starting in North London's Turkish-speaking communities, and growing to cover cities across the UK.",
  },
  {
    icon: HeartPulse,
    title: "Open source, community maintained",
    description:
      "The directory is a public good. Anyone can suggest corrections, additions, or new categories.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={[{ label: "About" }]} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        About {SITE_NAME}
      </h1>
      <p className="text-muted-foreground mt-4">
        {SITE_NAME} helps Turkish-speaking people across the UK find healthcare
        providers who speak their language — doctors, dentists, psychologists,
        physiotherapists, dietitians, clinics, hospitals and pharmacies —
        whether they need NHS or private care.
      </p>
      <p className="text-muted-foreground mt-4">
        Navigating a new healthcare system is hard enough without a language
        barrier. A short consultation can turn into a confusing, stressful
        experience when a patient can&apos;t fully explain their symptoms or
        understand their treatment. This directory exists to close that gap:
        every listing records the languages a provider speaks, whether they see
        NHS or private patients, which insurers they accept, and practical
        details like opening hours and accessibility.
      </p>

      <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {VALUES.map(({ icon: Icon, title, description }) => (
          <div key={title} className="border-border rounded-lg border p-4">
            <dt className="flex items-center gap-2 font-semibold">
              <Icon className="text-primary size-5" aria-hidden="true" />
              {title}
            </dt>
            <dd className="text-muted-foreground mt-2 text-sm">
              {description}
            </dd>
          </div>
        ))}
      </dl>

      <h2
        id="how-listings-work"
        className="mt-10 scroll-mt-24 text-lg font-semibold"
      >
        How listings work
      </h2>
      <p className="text-muted-foreground mt-2">
        Every listing starts as a recommendation from someone in the
        Turkish-speaking community, most often shared in community WhatsApp
        groups. We then look for the practitioner or place in public sources:
        the professional register (GMC, GDC, HCPC and others), the Care Quality
        Commission, and the clinic&apos;s own website.
      </p>
      <ul className="text-muted-foreground mt-3 list-disc space-y-1.5 pl-5">
        <li>
          <strong className="text-foreground">Verified</strong> means the
          details on the profile matched a public source when we checked. It is
          a statement about the details, not a recommendation of the person.
        </li>
        <li>
          Profiles without the mark are community recommendations we could not
          confirm, or have not yet checked.
        </li>
        <li>
          Where a registration number is shown, the profile links to the
          regulator&apos;s register so you can check it yourself.
        </li>
        <li>
          Each profile shows when it was last updated. Details change; always
          confirm with the provider before you travel or pay.
        </li>
      </ul>
      <p className="text-muted-foreground mt-3">
        Nothing here is medical advice. See the{" "}
        <Link href="/terms" className="text-primary underline">
          Terms &amp; Disclaimer
        </Link>{" "}
        for the full picture.
      </p>

      <h2 className="mt-10 text-lg font-semibold">Who runs this</h2>
      <p className="text-muted-foreground mt-2">
        {SITE_NAME} is an independent, volunteer-run project from within the UK
        Turkish-speaking community. It is not a healthcare provider and is not
        affiliated with the NHS or any clinic listed. Listings are free and
        cannot be bought. There are no adverts and no sponsored placements.
      </p>

      <h2 className="mt-10 text-lg font-semibold">
        Corrections, removals and contact
      </h2>
      <p className="text-muted-foreground mt-2">
        If something is wrong or out of date, use the Report an issue button on
        that profile. To add someone,{" "}
        <Link href="/suggest" className="text-primary underline">
          suggest a listing
        </Link>
        . If you are listed and want your entry changed or removed, tell us the
        same way and we will act on it. For anything else, the Send feedback
        button at the bottom of every page reaches the maintainer directly. How
        personal data is handled is set out in the{" "}
        <Link href="/privacy" className="text-primary underline">
          Privacy Policy
        </Link>
        .
      </p>

      <h2 className="mt-10 text-lg font-semibold">Get involved</h2>
      <p className="text-muted-foreground mt-2">
        {SITE_NAME} is open source. The full roadmap includes a database-backed
        admin panel, verified reviews, appointment booking, and support for more
        languages and communities — contributions and corrections are welcome on
        GitHub.
      </p>

      <h2 className="mt-10 text-lg font-semibold">Support the project</h2>
      <p className="text-muted-foreground mt-2">
        {SITE_NAME} is free to use, ad-free, and built and maintained in spare
        time. If it&apos;s helped you or someone you know, a small donation
        helps cover hosting and keeps the directory growing.
      </p>
      <Button
        asChild
        className="mt-4 bg-[#FF5E5B] text-white hover:bg-[#FF5E5B]/90"
      >
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer">
          <Coffee aria-hidden="true" />
          Support on Ko-fi
        </a>
      </Button>
    </div>
  );
}
