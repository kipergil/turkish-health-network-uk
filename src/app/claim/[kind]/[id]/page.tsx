import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { ClaimForm } from "@/components/ownership/claim-form";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import {
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  findActiveOwnershipClaim,
  getAllOrganizations,
  getAllProviders,
} from "@/lib/data";
import { claimPath, signInPath } from "@/lib/ownership";
import { providerDisplayName } from "@/lib/profile-labels";
import { favoriteSubjectKindSchema } from "@/lib/schemas";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "Claim a listing",
  description:
    "Ask to manage your own listing on Turkish Health UK and keep its details up to date.",
  path: "/claim",
  index: false,
});

export default async function ClaimListingPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  const { kind: rawKind, id: rawId } = await params;
  const kind = favoriteSubjectKindSchema.safeParse(rawKind);
  if (!kind.success) notFound();
  const subjectId = decodeURIComponent(rawId);

  let name: string;
  let profilePath: string;
  if (kind.data === "provider") {
    const provider = (await getAllProviders()).find(
      (candidate) => candidate.id === subjectId,
    );
    if (!provider) notFound();
    name = providerDisplayName(provider);
    profilePath = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
  } else {
    const organization = (await getAllOrganizations()).find(
      (candidate) => candidate.id === subjectId,
    );
    if (!organization) notFound();
    name = organization.name;
    profilePath = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;
  }

  const { userId } = await auth();
  if (!userId) redirect(signInPath(claimPath(kind.data, subjectId)));
  if (await findActiveOwnershipClaim(userId, kind.data, subjectId)) {
    redirect("/my-listings");
  }
  const user = await currentUser();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs
        items={[{ label: name, href: profilePath }, { label: "Claim" }]}
      />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        Claim {name}
      </h1>
      <p className="text-muted-foreground mt-2">
        Once we&apos;ve confirmed the listing is yours, you can keep it up to
        date yourself: name, photo, description, specialities, contact details
        and more. We check every claim by hand, so it can take a few days. What
        you send here is only seen by our team.
      </p>

      <div className="mt-6">
        <ClaimForm
          subjectKind={kind.data}
          subjectId={subjectId}
          defaultEmail={user?.primaryEmailAddress?.emailAddress}
        />
      </div>

      <p className="text-muted-foreground mt-6 text-sm">
        Not yours?{" "}
        <Link href={profilePath} className="text-primary hover:underline">
          Back to the listing
        </Link>
      </p>
    </div>
  );
}
