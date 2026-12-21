import type {
  FavoriteSubjectKind,
  OwnershipClaimStatus,
  OwnershipRelationship,
} from "@/lib/schemas";

/** Enough for someone who runs a few practices; a brake on anyone claiming the whole directory. */
export const MAX_PENDING_CLAIMS = 5;

/** Which answers to "how are you connected?" make sense for each kind of listing. */
export const RELATIONSHIPS_BY_KIND: Record<
  FavoriteSubjectKind,
  readonly OwnershipRelationship[]
> = {
  provider: ["self", "manager"],
  organization: ["owner", "manager"],
};

export const RELATIONSHIP_LABELS: Record<
  FavoriteSubjectKind,
  Partial<Record<OwnershipRelationship, string>>
> = {
  provider: {
    self: "This is me",
    manager: "I manage this profile for them",
  },
  organization: {
    owner: "I own or run this practice",
    manager: "I work here and look after its listing",
  },
};

export const CLAIM_STATUS_LABELS: Record<OwnershipClaimStatus, string> = {
  pending: "Waiting for review",
  approved: "Approved",
  rejected: "Not approved",
  revoked: "Access removed",
  released: "Given up",
  withdrawn: "Withdrawn",
};

export function claimPath(
  kind: FavoriteSubjectKind,
  subjectId: string,
): string {
  return `/claim/${kind}/${encodeURIComponent(subjectId)}`;
}

/** Clerk returns the visitor to `redirect_url` once they have signed in. */
export function signInPath(returnTo: string): string {
  return `/sign-in?redirect_url=${encodeURIComponent(returnTo)}`;
}
