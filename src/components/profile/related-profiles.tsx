import Link from "next/link";

export interface RelatedProfile {
  href: string;
  name: string;
  detail: string;
}

/** A short "others like this" list, so a profile is never a dead end. */
export function RelatedProfiles({
  heading,
  profiles,
  moreHref,
  moreLabel,
}: {
  heading: string;
  profiles: readonly RelatedProfile[];
  moreHref?: string;
  moreLabel?: string;
}) {
  if (profiles.length === 0) return null;
  return (
    <section aria-labelledby="related-heading">
      <h2 id="related-heading" className="text-xl font-semibold">
        {heading}
      </h2>
      <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile) => (
          <li key={profile.href}>
            <Link
              href={profile.href}
              className="border-border bg-card hover:border-primary/40 focus-visible:ring-ring/50 block h-full rounded-lg border p-3 transition-colors focus-visible:ring-3 focus-visible:outline-none"
            >
              <span className="block font-medium">{profile.name}</span>
              <span className="text-muted-foreground block text-sm">
                {profile.detail}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {moreHref && moreLabel ? (
        <p className="mt-3">
          <Link
            href={moreHref}
            className="text-primary text-sm font-medium hover:underline"
          >
            {moreLabel}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
