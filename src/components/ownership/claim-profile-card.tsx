import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { findActiveOwnershipClaim } from "@/lib/data";
import { claimPath, signInPath } from "@/lib/ownership";
import type { FavoriteSubjectKind, OwnershipClaim } from "@/lib/schemas";

/**
 * The quiet invitation on every profile for the person it is about: claim
 * the listing, or — once they have — go and manage it. Sits under the
 * contact details rather than among the visitor actions at the top, since
 * it speaks to one reader in a thousand.
 */
export function ClaimProfileCard({
  subjectKind,
  subjectId,
  signedIn,
  claim,
  language = DEFAULT_LANGUAGE,
}: {
  subjectKind: FavoriteSubjectKind;
  subjectId: string;
  signedIn: boolean;
  /** The viewer's own pending or approved claim on this listing, if any. */
  claim?: OwnershipClaim;
  language?: LanguageCode;
}) {
  const target = claimPath(subjectKind, subjectId);

  if (claim?.status === "approved") {
    return (
      <div className="border-primary/30 bg-primary/5 rounded-xl border p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <BadgeCheck className="text-primary size-4" aria-hidden="true" />
          {t("claim_card_managed_title", language)}
        </p>
        <Button asChild size="sm" className="mt-3">
          <Link href={`/my-listings/${claim.id}`}>
            {t("claim_card_manage", language)}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="border-border rounded-xl border border-dashed p-4">
      <p className="text-sm font-semibold">
        {t(`claim_card_title_${subjectKind}`, language)}
      </p>
      <p className="text-muted-foreground mt-1 text-sm text-pretty">
        {claim
          ? t("claim_card_pending", language)
          : t("claim_card_body", language)}
      </p>
      {claim ? (
        <Button asChild size="sm" variant="outline" className="mt-3">
          <Link href="/my-listings">{t("nav_my_listings", language)}</Link>
        </Button>
      ) : (
        <Button asChild size="sm" variant="outline" className="mt-3">
          <Link href={signedIn ? target : signInPath(target)} rel="nofollow">
            {t("claim_card_action", language)}
          </Link>
        </Button>
      )}
    </div>
  );
}

/**
 * The card with the viewer's own claim looked up for them. A failed lookup
 * falls back to the plain invitation: this is a side note on the page, not
 * a reason for a profile to stop rendering.
 */
export async function ClaimProfileSlot({
  subjectKind,
  subjectId,
  userId,
  language,
}: {
  subjectKind: FavoriteSubjectKind;
  subjectId: string;
  userId: string | null;
  language?: LanguageCode;
}) {
  const claim = userId
    ? await findActiveOwnershipClaim(userId, subjectKind, subjectId).catch(
        () => undefined,
      )
    : undefined;
  return (
    <ClaimProfileCard
      subjectKind={subjectKind}
      subjectId={subjectId}
      signedIn={userId !== null}
      claim={claim}
      language={language}
    />
  );
}
