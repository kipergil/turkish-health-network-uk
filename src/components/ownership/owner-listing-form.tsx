"use client";

import { useActionState, type ReactNode } from "react";
import { ImageUploadField } from "@/components/ownership/image-upload-field";
import { OpeningHoursEditor } from "@/components/ownership/opening-hours-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/lib/actions/member-actions";
import { saveOwnedListingAction } from "@/lib/actions/ownership-actions";
import {
  NHS_STATUSES,
  NHS_STATUS_LABELS,
  REGISTRATION_BODIES,
  type NhsStatus,
  type RegistrationBody,
} from "@/lib/constants/categories";
import {
  LANGUAGE_CODES,
  LANGUAGE_LABELS,
  type LanguageCode,
} from "@/lib/constants/languages";
import { OWNER_LIMITS } from "@/lib/owner-edit";
import type { ContactInfo, OpeningHoursEntry } from "@/lib/schemas/common";

const INITIAL_STATE: ActionState = { status: "idle" };

/** What the form starts from; the two kinds of listing share most fields. */
export type OwnerListingValues = {
  name: string;
  imageUrl?: string;
  nhsStatus: NhsStatus;
  languagesSpoken: LanguageCode[];
  specialityIds: string[];
  contact: ContactInfo;
  /** Whether the listing carries the Verified mark right now. */
  verified: boolean;
} & (
  | {
      kind: "provider";
      title: string;
      bio: string;
      bioTr?: string;
      qualifications: string[];
      yearsOfExperience?: number;
      registrationBody?: RegistrationBody;
      registrationNumber?: string;
    }
  | {
      kind: "organization";
      description: string;
      descriptionTr?: string;
      openingHours: OpeningHoursEntry[];
      googleMapsUrl?: string;
    }
);

const CHOICE_CLASS =
  "border-border has-checked:border-primary has-checked:bg-primary/5 flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-1.5 text-sm";
const SELECT_CLASS =
  "border-input bg-background focus-visible:ring-ring/50 h-10 w-full rounded-lg border px-2.5 text-sm focus-visible:ring-3 focus-visible:outline-none";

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
  specialityOptions,
}: {
  claimId: string;
  values: OwnerListingValues;
  /** The specialities this kind of listing may carry. */
  specialityOptions: { id: string; name: string }[];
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
  return (
    <form action={formAction} className="space-y-5">
      <Section title={isProvider ? "About you" : "About the practice"}>
        <ImageUploadField
          label={isProvider ? "Photo" : "Logo"}
          currentUrl={values.imageUrl}
          shape={isProvider ? "portrait" : "logo"}
        />
        {values.kind === "provider" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Field id="owner-title" label="Title">
              <Input
                id="owner-title"
                name="title"
                required
                maxLength={OWNER_LIMITS.title}
                defaultValue={values.title}
                placeholder="Dr"
              />
            </Field>
            <div className="sm:col-span-3">
              <Field id="owner-name" label="Name">
                <Input
                  id="owner-name"
                  name="name"
                  required
                  maxLength={OWNER_LIMITS.name}
                  autoComplete="name"
                  defaultValue={values.name}
                />
              </Field>
            </div>
          </div>
        ) : (
          <Field id="owner-name" label="Name of the practice">
            <Input
              id="owner-name"
              name="name"
              required
              maxLength={OWNER_LIMITS.name}
              autoComplete="organization"
              defaultValue={values.name}
            />
          </Field>
        )}
        {values.verified ? (
          <p className="text-muted-foreground text-sm">
            {isProvider
              ? "Changing your name or registration number takes the Verified mark off your listing until we've checked the new details."
              : "Changing the name takes the Verified mark off the listing until we've checked it."}
          </p>
        ) : null}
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

      <Section title={isProvider ? "Your practice" : "Services"}>
        {specialityOptions.length > 0 ? (
          <fieldset>
            <legend className="text-sm font-medium">Specialities</legend>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {specialityOptions.map((option) => (
                <label key={option.id} className={CHOICE_CLASS}>
                  <input
                    type="checkbox"
                    name="specialityIds"
                    value={option.id}
                    defaultChecked={values.specialityIds.includes(option.id)}
                    className="accent-primary size-4 shrink-0"
                  />
                  {option.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <fieldset>
          <legend className="text-sm font-medium">
            {isProvider ? "Patients you see" : "Patients seen"}
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {NHS_STATUSES.map((status) => (
              <label key={status} className={CHOICE_CLASS}>
                <input
                  type="radio"
                  name="nhsStatus"
                  value={status}
                  defaultChecked={values.nhsStatus === status}
                  className="accent-primary size-4"
                />
                {NHS_STATUS_LABELS[status]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium">Languages spoken</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LANGUAGE_CODES.map((code) => (
              <label key={code} className={CHOICE_CLASS}>
                <input
                  type="checkbox"
                  name="languages"
                  value={code}
                  defaultChecked={values.languagesSpoken.includes(code)}
                  className="accent-primary size-4"
                />
                {LANGUAGE_LABELS[code]}
              </label>
            ))}
          </div>
        </fieldset>

        {values.kind === "provider" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id="owner-register" label="Professional register">
              <select
                id="owner-register"
                name="registrationBody"
                defaultValue={values.registrationBody ?? ""}
                className={SELECT_CLASS}
              >
                <option value="">Not registered / not listed</option>
                {REGISTRATION_BODIES.map((body) => (
                  <option key={body} value={body}>
                    {body}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="owner-registration" label="Registration number">
              <Input
                id="owner-registration"
                name="registrationNumber"
                maxLength={30}
                defaultValue={values.registrationNumber}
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
