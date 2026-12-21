import { z } from "zod";
import { favoriteSubjectKindSchema } from "@/lib/schemas/favorite";

export const ownershipClaimStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "revoked",
  "released",
  "withdrawn",
]);
export type OwnershipClaimStatus = z.infer<typeof ownershipClaimStatusSchema>;

/** How the claimant is connected to the listing. */
export const ownershipRelationshipSchema = z.enum([
  "self", // "I am this practitioner"
  "owner", // "I own this practice"
  "manager", // "I manage it on their behalf"
]);
export type OwnershipRelationship = z.infer<typeof ownershipRelationshipSchema>;

/**
 * A signed-in member's claim to manage a provider or organization listing.
 * One collection covers the whole life of the relationship: a claim starts
 * `pending`, an admin approves or rejects it by hand, and an `approved`
 * claim *is* the permission to edit — there is no separate owners table.
 * Setting it to `revoked` takes that permission away again. The member can
 * also step back themselves: `released` is an owner giving up a listing
 * they managed, `withdrawn` a claimant cancelling before it was reviewed.
 * Either way the listing is free for someone else to claim.
 *
 * `contactEmail`, `contactPhone` and `evidence` are only ever shown to
 * admins, to check the claim; nothing here is published.
 */
export const ownershipClaimSchema = z.object({
  id: z.string().min(1),
  subjectKind: favoriteSubjectKindSchema,
  subjectId: z.string().min(1),
  /** The listing's name when it was claimed, so emails and the queue can say what it is. */
  subjectName: z.string().optional(),
  userId: z.string().min(1),
  relationship: ownershipRelationshipSchema,
  contactEmail: z.string().min(1),
  contactPhone: z.string().optional(),
  evidence: z.string().min(1),
  status: ownershipClaimStatusSchema.default("pending"),
  createdAt: z.string().min(1),
  reviewedAt: z.string().optional(),
  /** When the member gave the listing up or withdrew the claim. */
  releasedAt: z.string().optional(),
});

export type OwnershipClaim = z.infer<typeof ownershipClaimSchema>;
