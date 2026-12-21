"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionState } from "@/lib/actions/member-actions";
import { releaseOwnershipClaimAction } from "@/lib/actions/ownership-actions";

const INITIAL_STATE: ActionState = { status: "idle" };

/**
 * Lets a member walk away from a listing: give up one they manage, or
 * withdraw a claim that hasn't been reviewed yet. It asks first, because
 * getting access back means sending a new claim and waiting for it to be
 * checked again.
 */
export function ReleaseClaimDialog({
  claimId,
  listingName,
  approved,
}: {
  claimId: string;
  listingName: string;
  /** An approved claim is given up; a pending one is withdrawn. */
  approved: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    releaseOwnershipClaimAction.bind(null, claimId),
    INITIAL_STATE,
  );
  const action = approved ? "Give up this listing" : "Withdraw claim";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          {action}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {approved
              ? `Give up ${listingName}?`
              : `Withdraw your claim for ${listingName}?`}
          </DialogTitle>
          <DialogDescription>
            {approved
              ? "You will no longer be able to edit this listing. It stays in the directory as it is now, and someone else can claim it. To manage it again you would have to send a new claim and wait for us to check it."
              : "We won't review this claim. You can send a new one whenever you like."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          {state.status === "error" ? (
            <p className="text-destructive mb-3 text-sm" role="alert">
              {state.message}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              {approved ? "Keep managing it" : "Keep the claim"}
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending
                ? "Working…"
                : approved
                  ? "Give up listing"
                  : "Withdraw claim"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
