import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { EmptyState } from "@/components/shared/empty-state";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  getAllOrganizations,
  getAllProviders,
  getOwnershipClaimsByUser,
} from "@/lib/data";
import { CLAIM_STATUS_LABELS, signInPath } from "@/lib/ownership";
import { providerDisplayName } from "@/lib/profile-labels";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "My listings",
  description: "Listings you manage on Turkish Health UK.",
  path: "/my-listings",
  index: false,
});

const STATUS_NOTE = {
  pending:
    "We're checking this by hand and may get in touch to confirm. Nothing more to do for now.",
  approved: "You can change this listing's details whenever you need to.",
  rejected:
    "We couldn't confirm this claim. If that's a mistake, send it again with more detail.",
  revoked: "Your access to this listing was removed.",
} as const;

export default async function MyListingsPage() {
  const { userId } = await auth();
  if (!userId) redirect(signInPath("/my-listings"));

  const [claims, providers, organizations] = await Promise.all([
    getOwnershipClaimsByUser(userId),
    getAllProviders(),
    getAllOrganizations(),
  ]);

  const subjects = new Map<string, { name: string; path: string }>();
  for (const provider of providers) {
    subjects.set(provider.id, {
      name: providerDisplayName(provider),
      path: `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`,
    });
  }
  for (const organization of organizations) {
    subjects.set(organization.id, {
      name: organization.name,
      path: `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`,
    });
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs items={[{ label: "My listings" }]} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        My listings
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        Listings you&apos;ve claimed, and the ones you can manage.
      </p>

      {claims.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No listings yet"
            description="Open your own profile or your practice's page and choose “Claim this listing”."
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {claims.map((claim) => {
            const subject = subjects.get(claim.subjectId);
            return (
              <li
                key={claim.id}
                className="border-border bg-card rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-semibold">
                    {subject?.name ?? "A listing that was removed"}
                  </p>
                  <Badge
                    variant={
                      claim.status === "approved" ? "secondary" : "outline"
                    }
                  >
                    {CLAIM_STATUS_LABELS[claim.status]}
                  </Badge>
                </div>
                <p className="text-muted-foreground mt-1 text-sm">
                  {STATUS_NOTE[claim.status]}
                </p>
                {subject ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {claim.status === "approved" ? (
                      <Button asChild size="sm">
                        <Link href={`/my-listings/${claim.id}`}>
                          Edit details
                        </Link>
                      </Button>
                    ) : null}
                    <Button asChild size="sm" variant="outline">
                      <Link href={subject.path}>View listing</Link>
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
