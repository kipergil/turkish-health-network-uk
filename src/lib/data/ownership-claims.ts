import "server-only";
import { createItem, readItem, readItems, updateItem } from "@directus/sdk";
import { directus } from "@/lib/directus/client";
import { stripNulls } from "@/lib/directus/normalize";
import {
  ownershipClaimSchema,
  type FavoriteSubjectKind,
  type OwnershipClaim,
  type OwnershipClaimStatus,
  type OwnershipRelationship,
} from "@/lib/schemas";

/** Every claim awaiting admin review, oldest first. */
export async function getPendingOwnershipClaims(): Promise<OwnershipClaim[]> {
  const items = await directus.request(
    readItems("ownership_claims", {
      filter: { status: { _eq: "pending" } },
      sort: ["createdAt"],
      limit: -1,
    }),
  );
  return ownershipClaimSchema.array().parse(stripNulls(items));
}

/** A member's own claims, any status, newest first. */
export async function getOwnershipClaimsByUser(
  userId: string,
): Promise<OwnershipClaim[]> {
  const items = await directus.request(
    readItems("ownership_claims", {
      filter: { userId: { _eq: userId } },
      sort: ["-createdAt"],
      limit: -1,
    }),
  );
  return ownershipClaimSchema.array().parse(stripNulls(items));
}

export async function getOwnershipClaimById(
  id: string,
): Promise<OwnershipClaim | undefined> {
  const item = await directus
    .request(readItem("ownership_claims", id))
    .catch(() => undefined);
  return item ? ownershipClaimSchema.parse(stripNulls(item)) : undefined;
}

/**
 * The member's live claim on one listing, if any: a pending or approved
 * one. Rejected and revoked claims don't count, so the member can ask again.
 */
export async function findActiveOwnershipClaim(
  userId: string,
  subjectKind: FavoriteSubjectKind,
  subjectId: string,
): Promise<OwnershipClaim | undefined> {
  const claims = await getOwnershipClaimsByUser(userId);
  return claims.find(
    (claim) =>
      claim.subjectKind === subjectKind &&
      claim.subjectId === subjectId &&
      (claim.status === "pending" || claim.status === "approved"),
  );
}

export async function createOwnershipClaim(input: {
  subjectKind: FavoriteSubjectKind;
  subjectId: string;
  subjectName: string;
  userId: string;
  relationship: OwnershipRelationship;
  contactEmail: string;
  contactPhone?: string;
  evidence: string;
}): Promise<OwnershipClaim> {
  const item = await directus.request(
    createItem("ownership_claims", {
      ...input,
      status: "pending",
      createdAt: new Date().toISOString(),
    }),
  );
  return ownershipClaimSchema.parse(stripNulls(item));
}

export async function updateOwnershipClaimStatus(
  id: string,
  status: OwnershipClaimStatus,
): Promise<void> {
  await directus.request(
    updateItem("ownership_claims", id, {
      status,
      reviewedAt: new Date().toISOString(),
    }),
  );
}

/**
 * The member steps back from a listing: an approved claim becomes
 * `released`, a pending one `withdrawn`. A Directus Flow on this change
 * emails the admin.
 */
export async function releaseOwnershipClaim(
  id: string,
  status: Extract<OwnershipClaimStatus, "released" | "withdrawn">,
): Promise<void> {
  await directus.request(
    updateItem("ownership_claims", id, {
      status,
      releasedAt: new Date().toISOString(),
    }),
  );
}

/** The email a member signed up with, from the mirrored Clerk account. */
export async function getAppUserEmail(
  userId: string,
): Promise<string | undefined> {
  const user = await directus
    .request(readItem("app_users", userId, { fields: ["email"] }))
    .catch(() => undefined);
  return user?.email;
}
