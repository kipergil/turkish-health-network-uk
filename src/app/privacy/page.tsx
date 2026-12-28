import type { Metadata } from "next";
import Link from "next/link";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { SITE_NAME } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/page-metadata";

const LAST_UPDATED = "28 December 2026";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `What personal data ${SITE_NAME} collects, why, who processes it, how long it is kept and how to have it corrected or deleted.`,
  path: "/privacy",
});

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "summary",
    title: "1. The short version",
    body: (
      <ul>
        <li>
          You can browse the whole directory without an account. Browsing
          creates no profile of you.
        </li>
        <li>
          If you sign in, we keep only what is needed to link your favourites,
          reviews and suggestions to you.
        </li>
        <li>We do not sell personal data and we do not show adverts.</li>
        <li>
          You can ask for your data to be corrected or deleted at any time.
        </li>
      </ul>
    ),
  },
  {
    id: "what-we-collect",
    title: "2. What we collect",
    body: (
      <>
        <p>
          <strong>When you browse.</strong> We count page visits and key actions
          anonymously with Umami, a privacy-focused analytics tool we run on our
          own server. It records the page address, the site you came from, your
          browser, device type, language and approximate location (such as
          country and city). Your IP address is used at that moment to estimate
          the location and to avoid counting a visit twice; it is not saved in
          the statistics. Umami does not use cookies, does not build a profile
          of you and does not receive your name, search terms or anything you
          type. Key actions are things like opening a phone number, saving a
          listing or sending a review: we record that it happened and on which
          page, not who did it. Our hosting provider keeps standard server logs
          (such as IP address and time of request) for security and reliability.
        </p>
        <p>
          <strong>Your language choice.</strong> If you switch language, a
          cookie remembers it so pages open in that language next time. It holds
          only the language code.
        </p>
        <p>
          <strong>When you create an account.</strong> Sign-in is provided by
          Clerk. We receive and keep your name, email address and an account
          identifier.
        </p>
        <p>
          <strong>What you choose to submit.</strong> Favourites you save;
          reviews you write; listings you suggest; corrections you report; and
          anything you type into the feedback form. Reviews are shown publicly
          once approved. Please do not include medical details about yourself or
          anyone else.
        </p>
        <p>
          <strong>When you claim a listing.</strong> If you ask to manage your
          own listing, we keep the contact email, phone number and note you give
          us to confirm it is yours. Only our team sees these; they are not
          published. The details and photo you then add to the listing itself
          are published on it, and we keep a record of the changes you make.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "3. Why we use it",
    body: (
      <ul>
        <li>
          To run the features you ask for: saving favourites, publishing your
          review, handling your suggestion or correction (performance of our
          agreement with you).
        </li>
        <li>
          To keep the directory accurate, prevent abuse and understand which
          pages are useful (our legitimate interest in running a reliable
          community directory).
        </li>
        <li>To meet legal obligations if they arise.</li>
      </ul>
    ),
  },
  {
    id: "listed-professionals",
    title: "4. If you are listed in the directory",
    body: (
      <>
        <p>
          Listings contain professional details of healthcare practitioners and
          organisations: name, role, place of work, professional registration
          and business contact details. They come from community recommendations
          and from public sources such as professional registers and clinic
          websites. We publish them so that Turkish-speaking patients can find
          care in their own language (our legitimate interest, and theirs).
        </p>
        <p>
          If you are listed, you can claim your listing from its page and, once
          we have confirmed it is yours, keep its details up to date yourself.
          To have details corrected or removed instead, use the Report an issue
          button on your profile or the Send feedback button in the footer. We
          act on removal requests from the person or organisation concerned.
        </p>
      </>
    ),
  },
  {
    id: "who-processes",
    title: "5. Who processes data for us",
    body: (
      <>
        <p>
          We use a small number of service providers, each handling only what
          its job needs:
        </p>
        <ul>
          <li>Clerk, for sign-in and account management.</li>
          <li>
            Directus, the database behind the directory, which also stores
            favourites, reviews, suggestions and feedback.
          </li>
          <li>Vercel, which hosts the website.</li>
          <li>
            Umami, run by us on a rented server, for anonymous, cookie-free
            statistics on page visits and key actions.
          </li>
        </ul>
        <p>
          Some of these providers may process data outside the UK. Where they
          do, they rely on the safeguards UK data protection law requires. Maps
          and links to other websites are provided by third parties with their
          own privacy policies.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "6. How long we keep it",
    body: (
      <p>
        Account data is kept while your account exists. Favourites, reviews and
        suggestions are kept until you delete them or ask us to. Feedback
        messages are kept for as long as they are needed to act on them.
        Anonymous statistics are kept without a fixed end date, as they do not
        identify you.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "7. Your rights",
    body: (
      <>
        <p>
          Under UK data protection law you can ask for a copy of your personal
          data, have it corrected or deleted, object to or restrict how it is
          used, and withdraw consent where we rely on it.
        </p>
        <p>
          To use any of these rights, contact us through the Send feedback
          button in the footer of every page and say what you would like. If you
          are unhappy with our response you can complain to the Information
          Commissioner&apos;s Office at{" "}
          <a
            href="https://ico.org.uk/make-a-complaint/"
            target="_blank"
            rel="noopener noreferrer"
          >
            ico.org.uk
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "8. Changes to this policy",
    body: (
      <p>
        We may update this policy as the site changes. The date at the top shows
        the current version.
      </p>
    ),
  },
];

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
      <p className="text-muted-foreground mt-4">
        {SITE_NAME} is a community-maintained directory of Turkish-speaking
        healthcare in the UK. This page explains what personal data the site
        handles and the choices you have.
      </p>

      <nav
        aria-label="On this page"
        className="border-border mt-8 rounded-xl border p-4"
      >
        <p className="text-sm font-semibold">On this page</p>
        <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="scroll-mt-24"
          >
            <h2
              id={`${section.id}-heading`}
              className="text-xl font-semibold sm:text-2xl"
            >
              {section.title}
            </h2>
            <div className="text-muted-foreground [&_a]:text-primary [&_strong]:text-foreground mt-2 text-base leading-relaxed [&_a]:underline [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
              {section.body}
            </div>
          </section>
        ))}
      </div>

      <p className="text-muted-foreground mt-10 text-sm">
        See also the{" "}
        <Link href="/terms" className="text-primary underline">
          Terms &amp; Disclaimer
        </Link>
        .
      </p>
    </div>
  );
}
