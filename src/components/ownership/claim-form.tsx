"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/lib/actions/member-actions";
import { submitOwnershipClaimAction } from "@/lib/actions/ownership-actions";
import { RELATIONSHIPS_BY_KIND, RELATIONSHIP_LABELS } from "@/lib/ownership";
import type { FavoriteSubjectKind } from "@/lib/schemas";
import { track } from "@/lib/track";

const INITIAL_STATE: ActionState = { status: "idle" };

export function ClaimForm({
  subjectKind,
  subjectId,
  defaultEmail,
}: {
  subjectKind: FavoriteSubjectKind;
  subjectId: string;
  defaultEmail?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    submitOwnershipClaimAction.bind(null, subjectKind, subjectId),
    INITIAL_STATE,
  );
  const relationships = RELATIONSHIPS_BY_KIND[subjectKind];

  return (
    <form
      action={formAction}
      onSubmit={() => track("claim_submit")}
      className="space-y-5"
    >
      <fieldset>
        <legend className="text-sm font-medium">
          How are you connected to this listing?
        </legend>
        <div className="mt-2 space-y-2">
          {relationships.map((relationship, index) => (
            <label
              key={relationship}
              className="border-border has-checked:border-primary has-checked:bg-primary/5 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm"
            >
              <input
                type="radio"
                name="relationship"
                value={relationship}
                defaultChecked={index === 0}
                className="accent-primary size-4"
              />
              {RELATIONSHIP_LABELS[subjectKind][relationship]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="claim-email">Email we can reach you on</Label>
          <Input
            id="claim-email"
            name="contactEmail"
            type="email"
            autoComplete="email"
            defaultValue={defaultEmail}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="claim-phone">Phone (optional)</Label>
          <Input
            id="claim-phone"
            name="contactPhone"
            type="tel"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="claim-evidence">
          How can we confirm it&apos;s yours?
        </Label>
        <Textarea
          id="claim-evidence"
          name="evidence"
          rows={4}
          required
          minLength={10}
          maxLength={1000}
          aria-describedby="claim-evidence-hint"
        />
        <p id="claim-evidence-hint" className="text-muted-foreground text-sm">
          For example your GMC, GDC or HCPC number, a work email address at the
          practice, or the practice phone number we can call you on.
        </p>
      </div>

      {state.status === "error" && (
        <p className="text-destructive text-sm" role="alert">
          {state.message}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Sending…" : "Send claim"}
      </Button>
    </form>
  );
}
