import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/page-metadata";
import Link from "next/link";
import { AlertTriangle, Info } from "lucide-react";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { SITE_NAME } from "@/lib/constants/site";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Disclaimer",
  description: `Terms of use and disclaimer for ${SITE_NAME}. All listings come from friends' recommendations shared on WhatsApp. Nothing here is medical advice or a recommendation — always do your own research.`,
  path: "/terms",
});

const LAST_UPDATED = "28 December 2026";

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "what-this-site-is",
    title: "1. What this site is",
    body: (
      <>
        <p>
          {SITE_NAME} is a community-maintained directory that tells
          Turkish-speaking people in the UK which kinds of doctors, clinics and
          other health experts are available, should they ever need one. It is
          an information service only. It is not a healthcare provider, a
          referral service, a booking service or an NHS website.
        </p>
      </>
    ),
  },
  {
    id: "where-the-information-comes-from",
    title: "2. Where the information comes from",
    body: (
      <>
        <p>
          All listings, including the doctors, clinics, dentists, therapists and
          other practitioners shown, come from recommendations that friends and
          acquaintances shared in WhatsApp conversations. We have not inspected,
          audited, interviewed or verified these practitioners or the details
          given about them.
        </p>
        <p>
          A listing appearing here does <strong>not</strong> mean that we know
          the practitioner, have checked their qualifications, registration or
          insurance, or endorse the quality or safety of their services. Where a
          listing is marked &ldquo;Verified&rdquo;, that only means that one or
          more of its basic details, such as a phone number or address, was
          checked at some point. It is not a clinical or professional
          endorsement.
        </p>
      </>
    ),
  },
  {
    id: "not-medical-advice",
    title: "3. Not medical advice, not a recommendation",
    body: (
      <>
        <p>
          Nothing on this website is medical advice, a diagnosis, a treatment
          recommendation or a recommendation of any practitioner, clinic,
          hospital, treatment or insurer. Do not use this website to decide
          whether to seek care, what care to seek or who to see.
        </p>
        <p>
          If you are worried about your health, speak to a qualified health
          professional. In a medical emergency call <a href="tel:999">999</a>.
          For non-emergency NHS advice call <a href="tel:111">111</a>.
        </p>
      </>
    ),
  },
  {
    id: "do-your-own-research",
    title: "4. You must do your own research",
    body: (
      <>
        <p>
          Every user is responsible for doing their own research and checking
          everything for themselves. Please do not rely on any information
          written on this website. Before contacting or visiting anyone listed
          here, you should for example:
        </p>
        <ul>
          <li>
            confirm directly with the practitioner or organisation that the
            details (name, address, phone number, opening hours, languages
            spoken, fees, whether they are NHS or private, and insurance
            accepted) are correct and current;
          </li>
          <li>
            check the practitioner&apos;s registration with the relevant UK
            regulator (for example the GMC, GDC, HCPC or GPhC) and, for clinics
            and hospitals, the Care Quality Commission (CQC) register;
          </li>
          <li>
            read independent sources and reviews, and ask your GP or insurer
            where appropriate.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "no-warranty",
    title: "5. No guarantees",
    body: (
      <>
        <p>
          The information is provided &ldquo;as is&rdquo;. It may be wrong,
          incomplete or out of date: people move, retire, change their fees and
          stop practising. We make no promise about the accuracy, completeness,
          availability or suitability of any listing, or that the website will
          always be available or error-free.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "6. Our liability",
    body: (
      <>
        <p>
          To the fullest extent permitted by law, {SITE_NAME} and the people who
          run it accept no responsibility or liability for any loss, harm or
          damage of any kind arising from your use of, or reliance on, this
          website or any practitioner, organisation or third-party website
          listed on it, including any treatment you receive or decide not to
          receive.
        </p>
        <p>
          Nothing in these terms limits or excludes liability that cannot
          lawfully be limited or excluded, such as liability for death or
          personal injury caused by negligence or for fraud.
        </p>
      </>
    ),
  },
  {
    id: "reviews-and-submissions",
    title: "7. Reviews, suggestions and your content",
    body: (
      <>
        <p>
          If you sign in, you can save favourites, leave a review or suggest a
          listing. Reviews and suggestions are personal opinions of the people
          who write them, not of {SITE_NAME}, and they are moderated before they
          appear. Please be honest and polite, do not post anything unlawful,
          abusive or misleading, and do not include medical details about
          yourself or other people. We may edit, decline or remove content at
          any time. By submitting content you allow us to display it on this
          website.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "8. Accounts, analytics and privacy",
    body: (
      <>
        <p>
          Sign-in is provided by Clerk. We keep a minimal copy of your account
          details (for example your name and email address) so that your
          favourites, reviews and suggestions can be linked to you. Our feedback
          widget only sends what you type into it. We do not sell your personal
          data.
        </p>
        <p>
          We count page visits and key actions <strong>anonymously</strong> with
          Umami, an analytics tool we run on our own server. It uses no cookies
          and does not receive your name, your account or your search terms. The{" "}
          <Link href="/privacy">Privacy Policy</Link> explains what it records.
        </p>
        <p>
          You can ask us to correct or delete your data, or to change or remove
          a listing, using the &ldquo;Send feedback&rdquo; button in the footer
          of every page.
        </p>
      </>
    ),
  },
  {
    id: "third-party-links",
    title: "9. Links and third-party websites",
    body: (
      <>
        <p>
          Listings link to maps, phone numbers and other websites that we do not
          control. We are not responsible for their content or for what happens
          when you use them.
        </p>
      </>
    ),
  },
  {
    id: "listing-corrections",
    title: "10. Corrections and removal requests",
    body: (
      <>
        <p>
          If you are listed here and want your details corrected or removed, or
          you spot a mistake, please tell us with the &ldquo;Send
          feedback&rdquo; button in the footer, or use &ldquo;Suggest a
          change&rdquo; on the listing. We will review each request.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "11. Changes and governing law",
    body: (
      <>
        <p>
          We may update these terms from time to time; the date at the top shows
          when they last changed. By using the website you agree to the current
          version. These terms are governed by the laws of England and Wales,
          and the courts of England and Wales have jurisdiction, without
          affecting any rights you have as a consumer where you live.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={[{ label: "Terms & Disclaimer" }]} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        Terms &amp; Disclaimer
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Last updated {LAST_UPDATED}
      </p>

      <div
        role="note"
        className="border-primary/20 bg-primary/5 mt-6 flex gap-3 rounded-xl border p-4"
      >
        <AlertTriangle
          className="text-primary mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <ul className="space-y-2 text-base font-medium">
          <li>
            All listings come from friends&apos; recommendations shared on
            WhatsApp. We have not verified them.
          </li>
          <li>
            This website is <strong>not medical advice</strong> and{" "}
            <strong>not a recommendation</strong> of anyone listed.
          </li>
          <li>
            Do your own research. Do not rely on any information written here.
          </li>
          <li>
            It only informs people in the UK which kinds of experts are
            available, should they need one.
          </li>
        </ul>
      </div>

      <div
        role="note"
        lang="tr"
        className="border-border bg-muted/40 mt-4 flex gap-3 rounded-xl border p-4"
      >
        <Info
          className="text-muted-foreground mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <div className="space-y-2 text-sm leading-relaxed">
          <p className="font-semibold">Kısaca (Türkçe)</p>
          <p>
            Bu sitedeki tüm kişi ve kurumlar, arkadaşlarımızın WhatsApp
            üzerinden paylaştığı tavsiyelerden derlenmiştir ve tarafımızca
            doğrulanmamıştır. Bu site tıbbi tavsiye değildir ve listelenen
            hiçbir kişi veya kurum için tavsiye anlamına gelmez. Her kullanıcı
            kendi araştırmasını yapmalı, sitedeki hiçbir bilgiye güvenmemelidir.
            Site yalnızca Birleşik Krallık&apos;taki kullanıcılara, ihtiyaç
            duymaları halinde farklı uzmanların bulunabildiğini bildirir. Acil
            durumda 999&apos;u arayın.
          </p>
        </div>
      </div>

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
        See also{" "}
        <Link href="/about" className="text-primary underline">
          About {SITE_NAME}
        </Link>
        .
      </p>
    </div>
  );
}
