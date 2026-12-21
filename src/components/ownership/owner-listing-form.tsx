"use client";

import { useActionState, type ReactNode } from "react";
import { OpeningHoursEditor } from "@/components/ownership/opening-hours-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/lib/actions/member-actions";
import { saveOwnedListingAction } from "@/lib/actions/ownership-actions";
import { OWNER_LIMITS } from "@/lib/owner-edit";
import type { ContactInfo, OpeningHoursEntry } from "@/lib/schemas/common";

const INITIAL_STATE: ActionState = { status: "idle" };

/** What the form starts from; the two kinds of listing share most fields. */
export type OwnerListingValues = { contact: ContactInfo } & (
  | {
      kind: "provider";
      photoUrl?: string;
      bio: string;
      bioTr?: string;
      qualifications: string[];
      yearsOfExperience?: number;
    }
  | {
      kind: "organization";
      logoUrl?: string;
      description: string;
      descriptionTr?: string;
      openingHours: OpeningHoursEntry[];
      googleMapsUrl?: string;
    }
);

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function OwnerListingForm({
  claimId,
  values,
}: {
  claimId: string;
  values: OwnerListingValues;
}) {
  const [state, formAction, isPending] = useActionState(
    saveOwnedListingAction.bind(null, claimId),
    INITIAL_STATE,
  );
  const isProvider = values.kind === "provider";
  const text = isProvider
    ? { name: "bio", label: "biography", en: values.bio, tr: values.bioTr }
    : {
        name: "description",
        label: "description",
        en: values.description,
        tr: values.descriptionTr,
      };
  const image = isProvider
    ? { name: "photoUrl", label: "Photo link", value: values.photoUrl }
    : { name: "logoUrl", label: "Logo link", value: values.logoUrl };

  return (
    <form action={formAction} className="space-y-5">
      <Section title={isProvider ? "About you" : "About the practice"}>
        <Field
          id="owner-image"
          label={image.label}
          hint="The web address of an image that is already online, starting with https:// — for example the one on your own website."
        >
          <Input
            id="owner-image"
            name={image.name}
            type="url"
            inputMode="url"
            defaultValue={image.value}
            placeholder="https://"
            aria-describedby="owner-image-hint"
          />
        </Field>
        <Field id="owner-text-en" label={`English ${text.label}`}>
          <Textarea
            id="owner-text-en"
            name={text.name}
            rows={6}
            required
            maxLength={OWNER_LIMITS.description}
            defaultValue={text.en}
          />
        </Field>
        <Field
          id="owner-text-tr"
          label={`Turkish ${text.label}`}
          hint="Shown to visitors reading the site in Turkish. Leave empty to show them the English text."
        >
          <Textarea
            id="owner-text-tr"
            name={`${text.name}Tr`}
            rows={6}
            lang="tr"
            maxLength={OWNER_LIMITS.description}
            defaultValue={text.tr}
            aria-describedby="owner-text-tr-hint"
          />
        </Field>
        {values.kind === "provider" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Field
                id="owner-qualifications"
                label="Qualifications"
                hint="One per line."
              >
                <Textarea
                  id="owner-qualifications"
                  name="qualifications"
                  rows={4}
                  defaultValue={values.qualifications.join("\n")}
                  aria-describedby="owner-qualifications-hint"
                />
              </Field>
            </div>
            <Field id="owner-years" label="Years of experience">
              <Input
                id="owner-years"
                name="yearsOfExperience"
                type="number"
                inputMode="numeric"
                min={0}
                max={OWNER_LIMITS.years}
                defaultValue={values.yearsOfExperience}
              />
            </Field>
          </div>
        ) : null}
      </Section>

      <Section title="Contact details">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="owner-phone" label="Phone">
            <Input
              id="owner-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={values.contact.phone}
            />
          </Field>
          <Field id="owner-email" label="Email">
            <Input
              id="owner-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={values.contact.email}
            />
          </Field>
          <Field id="owner-website" label="Website">
            <Input
              id="owner-website"
              name="website"
              type="url"
              inputMode="url"
              placeholder="https://"
              defaultValue={values.contact.website}
            />
          </Field>
          <Field id="owner-instagram" label="Instagram or other social link">
            <Input
              id="owner-instagram"
              name="instagram"
              type="url"
              inputMode="url"
              placeholder="https://"
              defaultValue={values.contact.instagram}
            />
          </Field>
        </div>
        {values.kind === "organization" ? (
          <Field
            id="owner-maps"
            label="Google Maps link"
            hint="The link to your practice's own page on Google Maps."
          >
            <Input
              id="owner-maps"
              name="googleMapsUrl"
              type="url"
              inputMode="url"
              placeholder="https://"
              defaultValue={values.googleMapsUrl}
              aria-describedby="owner-maps-hint"
            />
          </Field>
        ) : null}
      </Section>

      {values.kind === "organization" ? (
        <Section title="Opening hours">
          <OpeningHoursEditor initial={values.openingHours} />
        </Section>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save changes"}
        </Button>
        {state.status !== "idle" ? (
          <p
            className={
              state.status === "error"
                ? "text-destructive text-sm"
                : "text-sm font-medium"
            }
            role={state.status === "error" ? "alert" : "status"}
          >
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
