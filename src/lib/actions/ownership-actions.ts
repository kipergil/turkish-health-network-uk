"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import type { ActionState } from "@/lib/actions/member-actions";
import { isAdmin } from "@/lib/admin";
import {
  ORGANIZATION_TYPE_ROUTES,
  PROVIDER_CATEGORY_ROUTES,
} from "@/lib/constants/categories";
import {
  createOwnershipClaim,
  findActiveOwnershipClaim,
  getAllOrganizations,
  getAllProviders,
  getOrganizationForOwner,
  getOwnershipClaimById,
  getOwnershipClaimsByUser,
  getProviderForOwner,
  saveOrganizationOwnerEdit,
  saveProviderOwnerEdit,
  updateOwnershipClaimStatus,
} from "@/lib/data";
import {
  formText,
  isValidPhone,
  parseOrganizationOwnerForm,
  parseProviderOwnerForm,
} from "@/lib/owner-edit";
import { RELATIONSHIPS_BY_KIND, MAX_PENDING_CLAIMS } from "@/lib/ownership";
import {
  favoriteSubjectKindSchema,
  ownershipClaimStatusSchema,
  ownershipRelationshipSchema,
  type FavoriteSubjectKind,
} from "@/lib/schemas";

const EVIDENCE_MIN = 10;
const EVIDENCE_MAX = 1000;

/**
 * A signed-in member asks to manage a listing. Nothing changes on the
 * listing itself: the claim waits in the moderation queue until an admin
 * has checked it by hand.
 */
export async function submitOwnershipClaimAction(
  subjectKind: FavoriteSubjectKind,
  subjectId: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { userId } = await auth();
  if (!userId) {
    return { status: "error", message: "Sign in to claim a listing." };
  }

  const kind = favoriteSubjectKindSchema.parse(subjectKind);
  const subjects =
    kind === "provider" ? await getAllProviders() : await getAllOrganizations();
  if (!subjects.some((subject) => subject.id === subjectId)) {
    return { status: "error", message: "That listing no longer exists." };
  }

  const relationship = ownershipRelationshipSchema.safeParse(
    formData.get("relationship"),
  );
  if (
    !relationship.success ||
    !RELATIONSHIPS_BY_KIND[kind].includes(relationship.data)
  ) {
    return {
      status: "error",
      message: "Tell us how you're connected to this listing.",
    };
  }

  const contactEmail = formText(formData, "contactEmail");
  if (!contactEmail || !z.email().safeParse(contactEmail).success) {
    return {
      status: "error",
      message: "Enter an email address we can reach you on.",
    };
  }
  const contactPhone = formText(formData, "contactPhone");
  if (contactPhone && !isValidPhone(contactPhone)) {
    return {
      status: "error",
      message:
        "Enter the phone number using digits, spaces and an optional leading +.",
    };
  }
  const evidence = formText(formData, "evidence");
  if (!evidence || evidence.length < EVIDENCE_MIN) {
    return {
      status: "error",
      message: "Tell us how we can confirm the listing is yours.",
    };
  }
  if (evidence.length > EVIDENCE_MAX) {
    return {
      status: "error",
      message: `Keep the note under ${EVIDENCE_MAX} characters.`,
    };
  }

  if (await findActiveOwnershipClaim(userId, kind, subjectId)) {
    return {
      status: "error",
      message: "You've already claimed this listing — see My listings.",
    };
  }
  const mine = await getOwnershipClaimsByUser(userId);
  if (
    mine.filter((claim) => claim.status === "pending").length >=
    MAX_PENDING_CLAIMS
  ) {
    return {
      status: "error",
      message:
        "You have several claims waiting already. We'll review those first.",
    };
  }

  await createOwnershipClaim({
    subjectKind: kind,
    subjectId,
    userId,
    relationship: relationship.data,
    contactEmail,
    contactPhone,
    evidence,
  });

  // Straight to the list, where the new claim sits with its status: the
  // claim page itself has nothing left to offer once a claim exists.
  revalidatePath("/my-listings");
  redirect("/my-listings");
}

/** Admin-only: approve or reject a pending claim, or revoke an approved one. */
export async function moderateOwnershipClaimAction(
  claimId: string,
  status: string,
): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error("Not authorized.");
  }
  await updateOwnershipClaimStatus(
    claimId,
    ownershipClaimStatusSchema.parse(status),
  );
  revalidatePath("/admin/queue");
  revalidatePath("/my-listings");
}

/**
 * An owner saves changes to their listing. The claim id in the form is not
 * trusted on its own: it has to be this member's claim and it has to be
 * approved right now, checked on every save, so revoking a claim takes
 * effect immediately.
 */
export async function saveOwnedListingAction(
  claimId: string,
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { userId } = await auth();
  if (!userId) {
    return { status: "error", message: "Sign in to manage your listing." };
  }

  const claim = await getOwnershipClaimById(claimId);
  if (!claim || claim.userId !== userId || claim.status !== "approved") {
    return {
      status: "error",
      message: "You don't have permission to edit this listing.",
    };
  }

  let profilePath: string;
  if (claim.subjectKind === "provider") {
    const current = await getProviderForOwner(claim.subjectId);
    if (!current) {
      return { status: "error", message: "That listing no longer exists." };
    }
    const parsed = parseProviderOwnerForm(formData);
    if (!parsed.ok) return { status: "error", message: parsed.message };
    await saveProviderOwnerEdit(current.provider, parsed.value);
    profilePath = `/${PROVIDER_CATEGORY_ROUTES[current.provider.category]}/${current.provider.slug}`;
  } else {
    const current = await getOrganizationForOwner(claim.subjectId);
    if (!current) {
      return { status: "error", message: "That listing no longer exists." };
    }
    const parsed = parseOrganizationOwnerForm(formData);
    if (!parsed.ok) return { status: "error", message: parsed.message };
    await saveOrganizationOwnerEdit(current.organization, parsed.value);
    profilePath = `/${ORGANIZATION_TYPE_ROUTES[current.organization.type]}/${current.organization.slug}`;
  }

  revalidatePath(profilePath);
  revalidatePath(`/my-listings/${claimId}`);
  return { status: "success", message: "Saved. Your listing is up to date." };
}
