import Link from "next/link";
import { FaqList, type FaqItem } from "@/components/shared/faq-list";

export interface FooterLink {
  label: string;
  href: string;
  count?: number;
}

function LinkBlock({
  heading,
  links,
}: {
  heading: string;
  links: readonly FooterLink[];
}) {
  if (links.length === 0) return null;
  return (
    <div className="border-border bg-card rounded-lg border p-4">
      <h3 className="font-semibold">{heading}</h3>
      <ul className="mt-2 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-primary inline-flex min-h-8 items-center gap-1 text-sm font-medium hover:underline"
            >
              {link.label}
              {link.count !== undefined ? (
                <span className="text-muted-foreground font-normal tabular-nums">
                  ({link.count})
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * What sits under a listing's results: ways onward (by city, to the other
 * sections), how a listing earns its "Verified" mark, and the questions
 * people most often arrive with.
 */
export function ListingFooter({
  cityHeading,
  cityLinks,
  relatedHeading,
  relatedLinks,
  faqs,
}: {
  cityHeading: string;
  cityLinks: readonly FooterLink[];
  relatedHeading: string;
  relatedLinks: readonly FooterLink[];
  faqs: readonly FaqItem[];
}) {
  return (
    <>
      <section aria-labelledby="explore-heading">
        <h2 id="explore-heading" className="text-xl font-semibold">
          Keep exploring
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          <LinkBlock heading={cityHeading} links={cityLinks} />
          <LinkBlock heading={relatedHeading} links={relatedLinks} />
          <div className="border-border bg-card rounded-lg border p-4">
            <h3 className="font-semibold">How listings are checked</h3>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              Listings begin as recommendations from the community. Where a
              profile is marked Verified, its details were checked against a
              public source, such as the professional register or the
              clinic&apos;s own website. It is not an endorsement.{" "}
              <Link
                href="/about#how-listings-work"
                className="text-primary font-medium hover:underline"
              >
                How this works
              </Link>
            </p>
          </div>
        </div>
      </section>
      <FaqList id="faq-heading" heading="Common questions" items={faqs} />
    </>
  );
}
