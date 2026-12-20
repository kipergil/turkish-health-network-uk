import Link from "next/link";
import type { FaqItem } from "@/components/shared/faq-list";

const linkClass = "text-primary font-medium hover:underline";

/**
 * Questions shown under a practitioner listing. Kept general and factual:
 * how the NHS and private routes work, and what this directory does and
 * does not vouch for. `plural` is the lower-case noun for the page
 * ("doctors", "dentists").
 */
export function providerListingFaqs(plural: string): FaqItem[] {
  return [
    {
      question: `How do I see one of these ${plural} on the NHS?`,
      answer: (
        <p>
          Look for the NHS or NHS &amp; Private label on a profile, or use the
          NHS filter. NHS care usually starts with your GP practice, which can
          refer you on. If you are more comfortable in Turkish, you can also ask
          any NHS service for an interpreter; this is free of charge.
        </p>
      ),
    },
    {
      question: "Do I need a referral for a private appointment?",
      answer: (
        <p>
          Many private clinics accept patients who book directly. If you plan to
          claim on health insurance, most insurers ask for a GP referral and
          their approval first, so check with your insurer before you book. The{" "}
          <Link href="/insurance" className={linkClass}>
            insurance page
          </Link>{" "}
          lists the insurers recorded for each listing.
        </p>
      ),
    },
    {
      question: "What does the Verified mark mean?",
      answer: (
        <p>
          It means the details on that profile were checked against a public
          source, such as the professional register or the clinic&apos;s own
          website. It does not mean we recommend that person. Profiles without
          the mark come from community recommendations and have not been
          checked. Always confirm registration and suitability yourself.
        </p>
      ),
    },
    {
      question: "Someone is missing or a detail is wrong. What can I do?",
      answer: (
        <p>
          Use{" "}
          <Link href="/suggest" className={linkClass}>
            Suggest a listing
          </Link>{" "}
          to add someone, or the Report an issue button on any profile to
          correct it.
        </p>
      ),
    },
  ];
}

/** `plural` is the lower-case noun for the page ("clinics", "pharmacies"). */
export function organizationListingFaqs(plural: string): FaqItem[] {
  return [
    {
      question: `Do these ${plural} have Turkish-speaking staff?`,
      answer: (
        <p>
          Places marked Turkish-speaking were recommended for that reason. Staff
          change, so call ahead and ask for a Turkish speaker when you book. NHS
          services can also arrange an interpreter free of charge.
        </p>
      ),
    },
    {
      question: "Are the opening hours up to date?",
      answer: (
        <p>
          Hours are shown where we have them and can change without notice,
          especially around bank holidays. Check with the place directly before
          you travel.
        </p>
      ),
    },
    {
      question: "What does the Verified mark mean?",
      answer: (
        <p>
          It means the address and contact details were checked against a public
          source, such as the place&apos;s own website or its regulator&apos;s
          listing. It is not a recommendation.
        </p>
      ),
    },
    {
      question: "Somewhere is missing or a detail is wrong. What can I do?",
      answer: (
        <p>
          Use{" "}
          <Link href="/suggest" className={linkClass}>
            Suggest a listing
          </Link>{" "}
          to add a place, or the Report an issue button on any profile to
          correct it.
        </p>
      ),
    },
  ];
}
