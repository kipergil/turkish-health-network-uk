import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  OwnerListingForm,
  type OwnerListingValues,
} from "@/components/ownership/owner-listing-form";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import {
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  getOrganizationForOwner,
  getOwnershipClaimById,
  getProviderForOwner,
} from "@/lib/data";
import { signInPath } from "@/lib/ownership";
import { providerDisplayName } from "@/lib/profile-labels";
import { buildMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildMetadata({
  title: "Manage your listing",
  description: "Change the details shown on your Turkish Health UK listing.",
  path: "/my-listings",
  index: false,
});

export default async function ManageListingPage({
  params,
}: {
  params: Promise<{ claimId: string }>;
}) {
  const { claimId } = await params;
  const { userId } = await auth();
  if (!userId) redirect(signInPath(`/my-listings/${claimId}`));

  // Someone else's claim, or one that isn't approved, looks the same as one
  // that doesn't exist.
  const claim = await getOwnershipClaimById(claimId);
  if (!claim || claim.userId !== userId || claim.status !== "approved") {
    notFound();
  }

  let name: string;
  let profilePath: string;
  let values: OwnerListingValues;
  if (claim.subjectKind === "provider") {
    const current = await getProviderForOwner(claim.subjectId);
    if (!current) notFound();
    const { provider } = current;
    name = providerDisplayName(provider);
    profilePath = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
    values = {
      kind: "provider",
      photoUrl: provider.photoUrl,
      bio: provider.bio,
      bioTr: current.bioTr,
      qualifications: provider.qualifications,
      yearsOfExperience: provider.yearsOfExperience,
      contact: provider.contact,
    };
  } else {
    const current = await getOrganizationForOwner(claim.subjectId);
    if (!current) notFound();
    const { organization } = current;
    name = organization.name;
    profilePath = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;
    values = {
      kind: "organization",
      logoUrl: organization.images[0],
      description: organization.description,
      descriptionTr: current.descriptionTr,
      openingHours: organization.openingHours,
      googleMapsUrl: organization.googleMapsUrl,
      contact: organization.contact,
    };
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageBreadcrumbs
        items={[
          { label: "My listings", href: "/my-listings" },
          { label: name },
        ]}
      />
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        {name}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">
        Changes appear on{" "}
        <Link href={profilePath} className="text-primary hover:underline">
          your listing
        </Link>{" "}
        as soon as you save. To change your name, speciality, registration, NHS
        status or address, use “Report an issue” on the listing and we&apos;ll
        update it for you.
      </p>

      <div className="mt-6">
        <OwnerListingForm claimId={claim.id} values={values} />
      </div>
    </div>
  );
}
