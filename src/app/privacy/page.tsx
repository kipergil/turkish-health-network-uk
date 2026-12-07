import type { Metadata } from "next";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { SITE_NAME } from "@/lib/constants/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, uses and stores personal data.`,
};

const LAST_UPDATED = "7 December 2026";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={[{ label: "Privacy Policy" }]} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        Privacy Policy
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Last updated {LAST_UPDATED}
      </p>

      <div className="text-muted-foreground mt-6 space-y-6 text-sm leading-relaxed">
        <p>
          {SITE_NAME} is a free, community-maintained directory, built and
          run by one person in their spare time rather than a registered
          company. This page explains what personal data the site collects,
          why, and what you can do about it. It is written in plain language
          rather than formal legal drafting — if you have a specific concern,
          use the feedback button (bottom of any page, or in the footer) to
          reach the person who runs the site directly.
        </p>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            What we collect, and why
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong>Account details.</strong> If you sign in, authentication
              is handled by Clerk, a third-party identity provider. We
              receive your email address and name from Clerk to show
              you&apos;re signed in and to link your favourites, reviews, and
              submissions to your account.
            </li>
            <li>
              <strong>Favourites.</strong> The providers and organizations
              you save are stored against your account so they&apos;re there
              next time you sign in.
            </li>
            <li>
              <strong>Reviews.</strong> A star rating and optional written
              comment, linked internally to your account so it can be
              moderated before it appears publicly. Published reviews are
              shown without your name.
            </li>
            <li>
              <strong>Listing suggestions and change requests.</strong> Any
              details you choose to submit when suggesting a new listing or
              correcting an existing one.
            </li>
            <li>
              <strong>Feedback widget.</strong> The feedback button sends
              your message, an optional email address if you give one, the
              page URL and title, your browser and screen size, and your
              browser&apos;s language setting. This goes to a shared feedback
              system the site owner also uses for a few other small
              projects — it is not shared with anyone outside that.
            </li>
            <li>
              <strong>Language preference.</strong> A single cookie
              remembers whether you&apos;re viewing the site in English or
              Turkish. It holds no other information and isn&apos;t used for
              tracking.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Analytics
          </h2>
          <p className="mt-2">
            We use Umami, a privacy-focused analytics tool, to see which
            pages are visited. It records page views, approximate location
            (country/city level, from IP address — the IP address itself is
            not stored), referrer, and device/browser type, without cookies
            and without building a profile that follows you across other
            websites.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Cookies
          </h2>
          <p className="mt-2">
            Beyond the language-preference cookie above, the only other
            cookies set are Clerk&apos;s authentication session cookies, and
            only if you choose to sign in. We don&apos;t use advertising or
            cross-site tracking cookies.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Directory content
          </h2>
          <p className="mt-2">
            Listings for doctors, dentists, clinics and other providers are
            compiled from public sources, sometimes with AI assistance, and
            are not personal data about our visitors. If you are a listed
            provider and want a detail corrected or removed, use the
            feedback button and we&apos;ll action it.
          </p>
        </section>

        <section>
          <h2 className="text-foreground text-base font-semibold">
            Your choices
          </h2>
          <p className="mt-2">
            You can use the directory, search, and browse without an
            account or any personal data being collected at all — signing in
            is only needed to save favourites or leave a review. If
            you&apos;d like your account data deleted, or have any other question about
            your data, use the feedback button to ask — it reaches the
            person who runs the site directly.
          </p>
        </section>
      </div>
    </div>
  );
}
