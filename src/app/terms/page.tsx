import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { SITE_NAME } from "@/lib/constants/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms for using ${SITE_NAME}.`,
};

const LAST_UPDATED = "7 December 2026";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={[{ label: "Terms of Use" }]} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        Terms of Use
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Last updated {LAST_UPDATED}
      </p>

      <div className="text-muted-foreground mt-6 space-y-6 text-sm leading-relaxed">
        <p>
          {SITE_NAME} is a free, community-maintained directory, built and
          run by one person in their spare time rather than a registered
          company. By using the site, you agree to the points below. This
          page is written in plain language rather than formal legal
          drafting.
        </p>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            This is a directory, not medical advice
          </h2>
          <p className="mt-2">
            Listings are compiled from public sources, sometimes with AI
            assistance, for general informational purposes only. Before
            booking an appointment or relying on any detail — opening hours,
            languages spoken, NHS or private status, insurance accepted —
            contact the doctor, dentist, clinic, hospital or organisation
            directly to confirm it. {SITE_NAME} accepts no responsibility
            for the accuracy, completeness, or currency of listing
            information, and nothing on this site is a recommendation or
            endorsement of any specific provider.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Accounts and your content
          </h2>
          <p className="mt-2">
            Creating an account is optional and only needed to save
            favourites, leave a review, or track your own submissions.
            Reviews, listing suggestions, and change requests you submit are
            moderated before anything is published, and may be edited for
            clarity or removed if they&apos;re inaccurate, abusive, or
            off-topic. Don&apos;t submit anything you don&apos;t have the
            right to share, or that identifies someone else without their
            consent.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Third-party links and services
          </h2>
          <p className="mt-2">
            The site links out to Google Maps, individual providers&apos;
            websites, and Ko-fi (for voluntary donations). Sign-in is
            handled by Clerk. We don&apos;t control those services and
            aren&apos;t responsible for their content, availability, or how
            they handle
            your data once you leave this site.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            No warranty, no liability
          </h2>
          <p className="mt-2">
            The site is provided as-is, free of charge, with no guarantee
            it will always be available, error-free, or up to date. To the
            fullest extent permitted by law, {SITE_NAME} and the person who
            runs it are not liable for any loss or harm arising from your
            use of the site or reliance on information found on it.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Changes
          </h2>
          <p className="mt-2">
            Because this is a free community project, features, listings,
            and these terms can change or be discontinued at any time,
            without notice. Continuing to use the site after a change means
            you accept the updated terms.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Governing law
          </h2>
          <p className="mt-2">
            These terms are governed by the law of England and Wales.
          </p>
        </section>

        <p>
          Questions about these terms? Use the feedback button on any page
          to reach the person who runs the site directly.
        </p>
      </div>
    </div>
  );
}
