import { z } from "zod";
import {
  safeUrlSchema,
  weekdaySchema,
  type ContactInfo,
  type OpeningHoursEntry,
  type Weekday,
} from "@/lib/schemas/common";

/**
 * Reads and checks what an owner typed into the "manage your listing" form.
 * Owners can change how their listing presents itself — photo, description,
 * contact details, opening hours — but not the facts the directory vouches
 * for (name, registration, speciality, NHS status, address), which stay
 * with the editors.
 *
 * Everything is checked here, before anything is written: a single
 * malformed value in a provider or organization record would fail schema
 * validation for the whole collection on the next read.
 */
export type ParseResult<T> =
  { ok: true; value: T } | { ok: false; message: string };

export const WEEKDAYS: readonly Weekday[] = weekdaySchema.options;

export const OWNER_LIMITS = {
  description: 2000,
  qualifications: 12,
  qualification: 120,
  url: 500,
  years: 70,
} as const;

export interface ProviderOwnerChanges {
  photoUrl?: string;
  bio: string;
  bioTr?: string;
  qualifications: string[];
  yearsOfExperience?: number;
  contact: ContactInfo;
}

export interface OrganizationOwnerChanges {
  logoUrl?: string;
  description: string;
  descriptionTr?: string;
  contact: ContactInfo;
  openingHours: OpeningHoursEntry[];
  googleMapsUrl?: string;
}

const PHONE_PATTERN = /^\+?[0-9 ()-]{6,24}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

/** A form field as trimmed text, or undefined when left empty. */
export function formText(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value);
}

function parseUrl(
  formData: FormData,
  name: string,
  label: string,
  options: { httpsOnly?: boolean } = {},
): ParseResult<string | undefined> {
  const value = formText(formData, name);
  if (!value) return { ok: true, value: undefined };
  if (
    value.length > OWNER_LIMITS.url ||
    !safeUrlSchema.safeParse(value).success ||
    (options.httpsOnly && !value.startsWith("https://"))
  ) {
    return fail(
      `${label} must be a full web address starting with ${options.httpsOnly ? "https://" : "http:// or https://"}.`,
    );
  }
  return { ok: true, value };
}

function parseContact(formData: FormData): ParseResult<ContactInfo> {
  const phone = formText(formData, "phone");
  if (phone && !isValidPhone(phone)) {
    return fail(
      "Enter the phone number using digits, spaces and an optional leading +.",
    );
  }
  const email = formText(formData, "email");
  if (email && !z.email().safeParse(email).success) {
    return fail("Enter a valid email address.");
  }
  const website = parseUrl(formData, "website", "Website");
  if (!website.ok) return website;
  const instagram = parseUrl(formData, "instagram", "Social media link");
  if (!instagram.ok) return instagram;

  // Only the keys that have a value, so an emptied field is removed rather
  // than stored as an empty string.
  return {
    ok: true,
    value: {
      ...(phone ? { phone } : {}),
      ...(email ? { email } : {}),
      ...(website.value ? { website: website.value } : {}),
      ...(instagram.value ? { instagram: instagram.value } : {}),
    },
  };
}

function parseDescription(
  formData: FormData,
  name: string,
  label: string,
  required: boolean,
): ParseResult<string | undefined> {
  const value = formText(formData, name);
  if (!value) {
    return required
      ? fail(`${label} can't be empty.`)
      : { ok: true, value: undefined };
  }
  if (value.length > OWNER_LIMITS.description) {
    return fail(
      `${label} is too long — keep it under ${OWNER_LIMITS.description} characters.`,
    );
  }
  return { ok: true, value };
}

/**
 * Opening hours come as a master switch plus, per day, an "open" tick and
 * two times. With the switch off the listing shows no hours at all, which
 * is different from a week of closed days.
 */
function parseOpeningHours(
  formData: FormData,
): ParseResult<OpeningHoursEntry[]> {
  if (formData.get("hoursEnabled") !== "on") return { ok: true, value: [] };

  const entries: OpeningHoursEntry[] = [];
  for (const day of WEEKDAYS) {
    if (formData.get(`open-${day}`) !== "on") {
      entries.push({ day, closed: true });
      continue;
    }
    const opens = formText(formData, `opens-${day}`);
    const closes = formText(formData, `closes-${day}`);
    if (
      !opens ||
      !closes ||
      !TIME_PATTERN.test(opens) ||
      !TIME_PATTERN.test(closes)
    ) {
      return fail(
        `Give both an opening and a closing time for ${day[0]!.toUpperCase()}${day.slice(1)}, or untick it.`,
      );
    }
    entries.push({ day, opens, closes, closed: false });
  }
  return { ok: true, value: entries };
}

export function parseProviderOwnerForm(
  formData: FormData,
): ParseResult<ProviderOwnerChanges> {
  const photoUrl = parseUrl(formData, "photoUrl", "Photo link", {
    httpsOnly: true,
  });
  if (!photoUrl.ok) return photoUrl;
  const bio = parseDescription(formData, "bio", "The English biography", true);
  if (!bio.ok) return bio;
  const bioTr = parseDescription(
    formData,
    "bioTr",
    "The Turkish biography",
    false,
  );
  if (!bioTr.ok) return bioTr;

  const qualifications = (formText(formData, "qualifications") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (qualifications.length > OWNER_LIMITS.qualifications) {
    return fail(
      `List up to ${OWNER_LIMITS.qualifications} qualifications, one per line.`,
    );
  }
  if (qualifications.some((line) => line.length > OWNER_LIMITS.qualification)) {
    return fail(
      `Keep each qualification under ${OWNER_LIMITS.qualification} characters.`,
    );
  }

  const yearsText = formText(formData, "yearsOfExperience");
  let yearsOfExperience: number | undefined;
  if (yearsText) {
    const years = Number(yearsText);
    if (!Number.isInteger(years) || years < 0 || years > OWNER_LIMITS.years) {
      return fail(
        `Years of experience must be a whole number from 0 to ${OWNER_LIMITS.years}.`,
      );
    }
    yearsOfExperience = years;
  }

  const contact = parseContact(formData);
  if (!contact.ok) return contact;

  return {
    ok: true,
    value: {
      photoUrl: photoUrl.value,
      bio: bio.value!,
      bioTr: bioTr.value,
      qualifications,
      yearsOfExperience,
      contact: contact.value,
    },
  };
}

export function parseOrganizationOwnerForm(
  formData: FormData,
): ParseResult<OrganizationOwnerChanges> {
  const logoUrl = parseUrl(formData, "logoUrl", "Logo link", {
    httpsOnly: true,
  });
  if (!logoUrl.ok) return logoUrl;
  const description = parseDescription(
    formData,
    "description",
    "The English description",
    true,
  );
  if (!description.ok) return description;
  const descriptionTr = parseDescription(
    formData,
    "descriptionTr",
    "The Turkish description",
    false,
  );
  if (!descriptionTr.ok) return descriptionTr;
  const contact = parseContact(formData);
  if (!contact.ok) return contact;
  const openingHours = parseOpeningHours(formData);
  if (!openingHours.ok) return openingHours;
  const googleMapsUrl = parseUrl(formData, "googleMapsUrl", "Google Maps link");
  if (!googleMapsUrl.ok) return googleMapsUrl;

  return {
    ok: true,
    value: {
      logoUrl: logoUrl.value,
      description: description.value!,
      descriptionTr: descriptionTr.value,
      contact: contact.value,
      openingHours: openingHours.value,
      googleMapsUrl: googleMapsUrl.value,
    },
  };
}
