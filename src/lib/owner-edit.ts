import { z } from "zod";
import {
  NHS_STATUSES,
  REGISTRATION_BODIES,
  type NhsStatus,
  type RegistrationBody,
} from "@/lib/constants/categories";
import { isLanguageCode, type LanguageCode } from "@/lib/constants/languages";
import {
  safeUrlSchema,
  weekdaySchema,
  type ContactInfo,
  type OpeningHoursEntry,
  type Weekday,
} from "@/lib/schemas/common";

/**
 * Reads and checks what an owner typed into the "manage your listing" form.
 * An approved owner can change almost everything about their listing —
 * name, photo, description, speciality, registration, NHS status,
 * languages, contact details, opening hours. What stays with the editors
 * is where it sits in the directory: its category, address and the
 * Verified mark (see lib/data/owner-edits.ts for when that mark is lifted).
 *
 * Everything is checked here, before anything is written: a single
 * malformed value in a provider or organization record would fail schema
 * validation for the whole collection on the next read.
 */
export type ParseResult<T> =
  { ok: true; value: T } | { ok: false; message: string };

export const WEEKDAYS: readonly Weekday[] = weekdaySchema.options;

export const OWNER_LIMITS = {
  name: 100,
  title: 20,
  description: 2000,
  qualifications: 12,
  qualification: 120,
  specialities: 10,
  url: 500,
  years: 70,
  /** Photos are shrunk in the browser first, so this is a ceiling, not a target. */
  imageBytes: 4 * 1024 * 1024,
} as const;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** What to do with the listing's photo or logo. */
export type PhotoChange =
  { kind: "keep" } | { kind: "remove" } | { kind: "upload"; file: File };

interface SharedOwnerChanges {
  name: string;
  photo: PhotoChange;
  nhsStatus: NhsStatus;
  languagesSpoken: LanguageCode[];
  specialityIds: string[];
  contact: ContactInfo;
}

export interface ProviderOwnerChanges extends SharedOwnerChanges {
  title: string;
  bio: string;
  bioTr?: string;
  qualifications: string[];
  yearsOfExperience?: number;
  registrationBody?: RegistrationBody;
  registrationNumber?: string;
}

export interface OrganizationOwnerChanges extends SharedOwnerChanges {
  description: string;
  descriptionTr?: string;
  openingHours: OpeningHoursEntry[];
  googleMapsUrl?: string;
}

/** What the form may offer; anything else in the request is refused. */
export interface OwnerFormOptions {
  allowedSpecialityIds: ReadonlySet<string>;
}

const PHONE_PATTERN = /^\+?[0-9 ()-]{6,24}$/;
const REGISTRATION_NUMBER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 /-]{2,29}$/;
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

function parseName(
  formData: FormData,
  field: string,
  label: string,
  max: number,
): ParseResult<string> {
  const value = formText(formData, field)?.replace(/\s+/g, " ");
  if (!value || value.length < 2) return fail(`${label} can't be empty.`);
  if (value.length > max) {
    return fail(`${label} is too long — keep it under ${max} characters.`);
  }
  return { ok: true, value };
}

function parsePhoto(formData: FormData): ParseResult<PhotoChange> {
  const file = formData.get("photoFile");
  if (file instanceof File && file.size > 0) {
    if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
      return fail("The photo must be a JPEG, PNG or WebP image.");
    }
    if (file.size > OWNER_LIMITS.imageBytes) {
      return fail("That photo is too large. Try one under 4 MB.");
    }
    return { ok: true, value: { kind: "upload", file } };
  }
  return {
    ok: true,
    value: { kind: formData.get("removePhoto") === "on" ? "remove" : "keep" },
  };
}

function parseShared(
  formData: FormData,
  options: OwnerFormOptions,
): ParseResult<Omit<SharedOwnerChanges, "name">> {
  const photo = parsePhoto(formData);
  if (!photo.ok) return photo;

  const nhsStatus = formData.get("nhsStatus");
  if (
    typeof nhsStatus !== "string" ||
    !(NHS_STATUSES as readonly string[]).includes(nhsStatus)
  ) {
    return fail(
      "Choose whether you see NHS patients, private patients or both.",
    );
  }

  const languagesSpoken = [
    ...new Set(
      formData
        .getAll("languages")
        .filter((value): value is string => typeof value === "string")
        .filter(isLanguageCode),
    ),
  ];
  if (languagesSpoken.length === 0) {
    return fail("Choose at least one language.");
  }

  const specialityIds = [
    ...new Set(
      formData
        .getAll("specialityIds")
        .filter((value): value is string => typeof value === "string"),
    ),
  ];
  if (specialityIds.some((id) => !options.allowedSpecialityIds.has(id))) {
    return fail("One of the specialities isn't available for this listing.");
  }
  if (specialityIds.length > OWNER_LIMITS.specialities) {
    return fail(`Choose up to ${OWNER_LIMITS.specialities} specialities.`);
  }

  const contact = parseContact(formData);
  if (!contact.ok) return contact;

  return {
    ok: true,
    value: {
      photo: photo.value,
      nhsStatus: nhsStatus as NhsStatus,
      languagesSpoken,
      specialityIds,
      contact: contact.value,
    },
  };
}

/**
 * The register can stand without a number — plenty of listings were added
 * knowing only that someone is on the GMC register — but a number means
 * nothing without the register it belongs to.
 */
function parseRegistration(
  formData: FormData,
): ParseResult<{ body?: RegistrationBody; number?: string }> {
  const body = formText(formData, "registrationBody");
  const number = formText(formData, "registrationNumber");
  if (body && !(REGISTRATION_BODIES as readonly string[]).includes(body)) {
    return fail("Choose a register from the list.");
  }
  if (number && !body) {
    return fail("Choose the register your number is on.");
  }
  if (number && !REGISTRATION_NUMBER_PATTERN.test(number)) {
    return fail("Enter your registration number using letters and digits.");
  }
  return {
    ok: true,
    value: { body: body as RegistrationBody | undefined, number },
  };
}

export function parseProviderOwnerForm(
  formData: FormData,
  options: OwnerFormOptions,
): ParseResult<ProviderOwnerChanges> {
  const title = parseName(formData, "title", "Your title", OWNER_LIMITS.title);
  if (!title.ok) return title;
  const name = parseName(formData, "name", "Your name", OWNER_LIMITS.name);
  if (!name.ok) return name;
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

  const registration = parseRegistration(formData);
  if (!registration.ok) return registration;
  const shared = parseShared(formData, options);
  if (!shared.ok) return shared;

  return {
    ok: true,
    value: {
      ...shared.value,
      title: title.value,
      name: name.value,
      bio: bio.value!,
      bioTr: bioTr.value,
      qualifications,
      yearsOfExperience,
      registrationBody: registration.value.body,
      registrationNumber: registration.value.number,
    },
  };
}

export function parseOrganizationOwnerForm(
  formData: FormData,
  options: OwnerFormOptions,
): ParseResult<OrganizationOwnerChanges> {
  const name = parseName(formData, "name", "The name", OWNER_LIMITS.name);
  if (!name.ok) return name;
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
  const openingHours = parseOpeningHours(formData);
  if (!openingHours.ok) return openingHours;
  const googleMapsUrl = parseUrl(formData, "googleMapsUrl", "Google Maps link");
  if (!googleMapsUrl.ok) return googleMapsUrl;
  const shared = parseShared(formData, options);
  if (!shared.ok) return shared;

  return {
    ok: true,
    value: {
      ...shared.value,
      name: name.value,
      description: description.value!,
      descriptionTr: descriptionTr.value,
      openingHours: openingHours.value,
      googleMapsUrl: googleMapsUrl.value,
    },
  };
}
