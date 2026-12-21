import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  OwnerListingForm,
  type OwnerListingValues,
} from "@/components/ownership/owner-listing-form";
import { ReleaseClaimDialog } from "@/components/ownership/release-claim-dialog";
import { PageBreadcrumbs } from "@/components/shared/page-breadcrumbs";
import {
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  getAllSpecialities,
  getOrganizationForOwner,
  getOwnershipClaimById,
  getProviderForOwner,
  getSpecialitiesByCategory,
} from "@/lib/data";
import { signInPath } from "@/lib/ownership";
import { providerDisplayName } from "@/lib/profile-labels";
import type { Speciality } from "@/lib/schemas";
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
  let specialityOptions: Speciality[];
  if (claim.subjectKind === "provider") {
    const current = await getProviderForOwner(claim.subjectId);
    if (!current) notFound();
    const { provider } = current;
    name = providerDisplayName(provider);
    profilePath = `/${PROVIDER_CATEGORY_ROUTES[provider.category]}/${provider.slug}`;
    specialityOptions = await getSpecialitiesByCategory(provider.category);
    values = {
      kind: "provider",
      title: provider.title,
      name: provider.name,
      imageUrl: provider.photoUrl || undefined,
      bio: provider.bio,
      bioTr: current.bioTr,
      qualifications: provider.qualifications,
      yearsOfExperience: provider.yearsOfExperience,
      registrationBody: provider.registrationBody,
      registrationNumber: provider.registrationNumber,
      specialityIds: provider.specialityIds,
      languagesSpoken: provider.languagesSpoken,
      nhsStatus: provider.nhsStatus,
      contact: provider.contact,
      verified: provider.verified,
    };
  } else {
    const current = await getOrganizationForOwner(claim.subjectId);
    if (!current) notFound();
    const { organization } = current;
    name = organization.name;
    profilePath = `/${ORGANIZATION_TYPE_ROUTES[organization.type]}/${organization.slug}`;
    specialityOptions = await getAllSpecialities();
    values = {
      kind: "organization",
      name: organization.name,
      imageUrl: organization.images[0],
      description: organization.description,
      descriptionTr: current.descriptionTr,
      openingHours: organization.openingHours,
      googleMapsUrl: organization.googleMapsUrl,
      specialityIds: organization.specialityIds,
      languagesSpoken: organization.languagesSpoken,
      nhsStatus: organization.nhsStatus,
      contact: organization.contact,
      verified: organization.verified,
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
        as soon as you save. To change the address, or to move the listing to a
        different section, use “Report an issue” on the listing and we&apos;ll
        update it for you.
      </p>

      <div className="mt-6">
        <OwnerListingForm
          claimId={claim.id}
          values={values}
          specialityOptions={specialityOptions
            .map((speciality) => ({ id: speciality.id, name: speciality.name }))
            .sort((a, b) => a.name.localeCompare(b.name))}
        />
      </div>

      <section
        aria-labelledby="give-up-heading"
        className="border-border mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6"
      >
        <div>
          <h2 id="give-up-heading" className="text-sm font-semibold">
            No longer the right person?
          </h2>
          <p className="text-muted-foreground mt-1 max-w-md text-sm">
            Give the listing up so that someone else can claim it. The listing
            itself stays as it is.
          </p>
        </div>
        <ReleaseClaimDialog claimId={claim.id} listingName={name} approved />
      </section>
    </div>
  );
}
