import "server-only";
import {
  createFolder,
  createItem,
  deleteItems,
  readFolders,
  readItem,
  readItems,
  updateItem,
  uploadFiles,
} from "@directus/sdk";
import { NHS_STATUS_LABELS } from "@/lib/constants/categories";
import { LANGUAGE_LABELS } from "@/lib/constants/languages";
import { directus } from "@/lib/directus/client";
import { stripNulls } from "@/lib/directus/normalize";
import type {
  OrganizationOwnerChanges,
  PhotoChange,
  ProviderOwnerChanges,
} from "@/lib/owner-edit";
import {
  organizationSchema,
  providerSchema,
  type Organization,
  type OwnershipClaim,
  type Provider,
} from "@/lib/schemas";

/** The one language, besides English, that owners can write their text in. */
const TRANSLATED_LANGUAGE = "tr";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function readTranslation(
  collection: string,
  itemId: string,
  field: string,
): Promise<string | undefined> {
  const rows = await directus.request(
    readItems("translations", {
      filter: {
        collection: { _eq: collection },
        itemId: { _eq: itemId },
        field: { _eq: field },
        language: { _eq: TRANSLATED_LANGUAGE },
      },
      limit: 1,
    }),
  );
  return rows[0]?.value;
}

/**
 * Sets, replaces or — when `value` is empty — removes the Turkish version
 * of one field. Removing it lets Turkish-speaking visitors fall back to the
 * English text instead of reading a translation of something that has
 * since been rewritten.
 */
async function writeTranslation(
  collection: string,
  itemId: string,
  field: string,
  value: string | undefined,
): Promise<void> {
  const rows = await directus.request(
    readItems("translations", {
      filter: {
        collection: { _eq: collection },
        itemId: { _eq: itemId },
        field: { _eq: field },
        language: { _eq: TRANSLATED_LANGUAGE },
      },
      fields: ["id", "value"],
      limit: -1,
    }),
  );

  if (!value) {
    if (rows.length > 0) {
      await directus.request(
        deleteItems(
          "translations",
          rows.map((row) => row.id),
        ),
      );
    }
    return;
  }

  const [first, ...duplicates] = rows;
  if (!first) {
    await directus.request(
      createItem("translations", {
        collection,
        itemId,
        field,
        language: TRANSLATED_LANGUAGE,
        value,
      }),
    );
    return;
  }
  if (first.value !== value) {
    await directus.request(updateItem("translations", first.id, { value }));
  }
  if (duplicates.length > 0) {
    await directus.request(
      deleteItems(
        "translations",
        duplicates.map((row) => row.id),
      ),
    );
  }
}

/**
 * The record exactly as stored: English text, whatever language the owner
 * is browsing in. (`getAllProviders` overlays translations, so an owner
 * reading the site in Turkish would otherwise be handed the Turkish
 * biography to edit as if it were the English one.)
 */
export async function getProviderForOwner(
  id: string,
): Promise<{ provider: Provider; bioTr?: string } | undefined> {
  const item = await directus
    .request(readItem("providers", id))
    .catch(() => undefined);
  if (!item) return undefined;
  return {
    provider: providerSchema.parse(stripNulls(item)),
    bioTr: await readTranslation("providers", id, "bio"),
  };
}

export async function getOrganizationForOwner(
  id: string,
): Promise<{ organization: Organization; descriptionTr?: string } | undefined> {
  const item = await directus
    .request(readItem("organizations", id))
    .catch(() => undefined);
  if (!item) return undefined;
  return {
    organization: organizationSchema.parse(stripNulls(item)),
    descriptionTr: await readTranslation("organizations", id, "description"),
  };
}

/** Thrown for a problem the owner can fix; its message is shown to them. */
export class OwnerEditError extends Error {}

/** JPEG, PNG and WebP by their first bytes — the browser's word for the type isn't enough. */
function looksLikeImage(bytes: Uint8Array): boolean {
  const starts = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);
  return (
    starts(0xff, 0xd8, 0xff) ||
    starts(0x89, 0x50, 0x4e, 0x47) ||
    (starts(0x52, 0x49, 0x46, 0x46) &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50)
  );
}

/**
 * The owner's own folder inside this site's upload folder, made the first
 * time they upload. Directus is shared with other apps: everything this
 * site stores lives under one root folder (DIRECTUS_UPLOAD_FOLDER_ID), and
 * inside it each owner's files are kept apart under their account id.
 */
async function ownerFolderId(root: string, userId: string): Promise<string> {
  const existing = await directus.request(
    readFolders({
      filter: { parent: { _eq: root }, name: { _eq: userId } },
      fields: ["id"],
      limit: 1,
    }),
  );
  if (existing[0]) return existing[0].id;
  const created = await directus.request(
    createFolder({ name: userId, parent: root }),
  );
  return created.id;
}

/** Stores an owner's photo in their folder and returns its public address. */
async function uploadListingImage(
  file: File,
  title: string,
  userId: string,
): Promise<string> {
  const root = process.env.DIRECTUS_UPLOAD_FOLDER_ID;
  const base = process.env.DIRECTUS_URL;
  if (!root || !base) {
    throw new OwnerEditError(
      "Photo upload isn't set up yet. Save your other changes without a new photo.",
    );
  }
  if (!looksLikeImage(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
    throw new OwnerEditError("That file isn't a JPEG, PNG or WebP image.");
  }

  // Directus reads the fields in order: everything about the file has to
  // come before the file itself.
  const form = new FormData();
  form.append("folder", await ownerFolderId(root, userId));
  form.append("title", title);
  form.append("file", file, file.name || "photo.jpg");
  const uploaded = (await directus.request(uploadFiles(form))) as {
    id?: string;
  };
  if (!uploaded?.id) {
    throw new OwnerEditError("The photo couldn't be saved. Please try again.");
  }
  return `${base.replace(/\/$/, "")}/assets/${uploaded.id}`;
}

async function resolvePhoto(
  change: PhotoChange,
  current: string | undefined,
  title: string,
  userId: string,
): Promise<string | undefined> {
  if (change.kind === "remove") return undefined;
  if (change.kind === "upload") {
    return uploadListingImage(change.file, title, userId);
  }
  return current || undefined;
}

// --- What changed, for the note the admin receives -------------------------

interface ChangeLine {
  label: string;
  from: string;
  to: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shorten(value: string, max = 240): string {
  return value.length > max ? `${value.slice(0, max)}…` : value;
}

function show(value: unknown): string {
  if (value === undefined || value === null || value === "") return "—";
  if (Array.isArray(value)) {
    return value.length === 0
      ? "—"
      : value.map((item) => show(item)).join(", ");
  }
  if (typeof value === "object") return JSON.stringify(value);
  return shorten(String(value));
}

/** One line per field whose value is different after the edit. */
function changedLines(
  fields: readonly { label: string; from: unknown; to: unknown }[],
): ChangeLine[] {
  return fields
    .map((field) => ({
      label: field.label,
      from: show(field.from),
      to: show(field.to),
    }))
    .filter((line) => line.from !== line.to);
}

function formatHours(
  hours: readonly {
    day: string;
    opens?: string;
    closes?: string;
    closed: boolean;
  }[],
): string {
  return hours
    .map((entry) =>
      entry.closed || !entry.opens || !entry.closes
        ? `${entry.day.slice(0, 3)} closed`
        : `${entry.day.slice(0, 3)} ${entry.opens}–${entry.closes}`,
    )
    .join(", ");
}

/**
 * Records the edit in `owner_edits`; a Directus Flow on that collection
 * emails the admin. Owners' changes go live without review, so this note
 * is how an editor finds out what was changed. A failure here must not
 * undo or hide a save that has already happened.
 */
async function recordOwnerEdit(
  claim: OwnershipClaim,
  subjectName: string,
  profileUrl: string,
  lines: readonly ChangeLine[],
  verifiedRemoved: boolean,
): Promise<void> {
  if (lines.length === 0) return;
  const summary = `<ul>${lines
    .map(
      (line) =>
        `<li><strong>${escapeHtml(line.label)}:</strong> ${escapeHtml(line.from)} → ${escapeHtml(line.to)}</li>`,
    )
    .join("")}</ul>`;
  try {
    await directus.request(
      createItem("owner_edits", {
        claimId: claim.id,
        subjectKind: claim.subjectKind,
        subjectId: claim.subjectId,
        subjectName,
        profileUrl,
        userId: claim.userId,
        ownerEmail: claim.contactEmail,
        summary,
        verifiedRemoved,
        createdAt: new Date().toISOString(),
      }),
    );
  } catch (error) {
    console.error("Could not record owner edit", error);
  }
}

export interface OwnerSaveContext {
  claim: OwnershipClaim;
  /** Absolute address of the public listing, for the admin's email. */
  profileUrl: string;
  /** Speciality names by id, to describe a change in words. */
  specialityNames: ReadonlyMap<string, string>;
}

const specialityList = (
  ids: readonly string[],
  names: ReadonlyMap<string, string>,
) => ids.map((id) => names.get(id) ?? id);
const languageList = (codes: readonly (keyof typeof LANGUAGE_LABELS)[]) =>
  codes.map((code) => LANGUAGE_LABELS[code]);

export async function saveProviderOwnerEdit(
  provider: Provider,
  currentBioTr: string | undefined,
  changes: ProviderOwnerChanges,
  context: OwnerSaveContext,
): Promise<{ verifiedRemoved: boolean }> {
  const updatedAt = today();
  const photoUrl = await resolvePhoto(
    changes.photo,
    provider.photoUrl,
    `${changes.title} ${changes.name}`,
    context.claim.userId,
  );
  // The Verified mark says an editor compared this name and registration
  // with a public register. Once the owner changes either, that is no
  // longer true, so the mark comes off until someone has looked again.
  const identityChanged =
    changes.name !== provider.name ||
    (changes.registrationBody ?? "") !== (provider.registrationBody ?? "") ||
    (changes.registrationNumber ?? "") !== (provider.registrationNumber ?? "");
  const verifiedRemoved = provider.verified && identityChanged;

  const next = {
    title: changes.title,
    name: changes.name,
    photoUrl,
    bio: changes.bio,
    qualifications: changes.qualifications,
    yearsOfExperience: changes.yearsOfExperience,
    registrationBody: changes.registrationBody,
    registrationNumber: changes.registrationNumber,
    specialityIds: changes.specialityIds,
    languagesSpoken: changes.languagesSpoken,
    turkishSpeaking: changes.languagesSpoken.includes("tr"),
    nhsStatus: changes.nhsStatus,
    contact: changes.contact,
    verified: verifiedRemoved ? false : provider.verified,
    updatedAt,
  };
  // Check the record that would result before writing it: a value the read
  // schema rejects would take every page that lists providers down with it.
  providerSchema.parse({ ...provider, ...next });

  await directus.request(
    updateItem("providers", provider.id, {
      ...next,
      // `null` clears the column; `undefined` would leave the old value.
      photoUrl: next.photoUrl ?? null,
      yearsOfExperience: next.yearsOfExperience ?? null,
      registrationBody: next.registrationBody ?? null,
      registrationNumber: next.registrationNumber ?? null,
    } as Partial<Provider>),
  );
  await writeTranslation("providers", provider.id, "bio", changes.bioTr);

  const names = context.specialityNames;
  await recordOwnerEdit(
    context.claim,
    `${next.title} ${next.name}`,
    context.profileUrl,
    changedLines([
      { label: "Title", from: provider.title, to: next.title },
      { label: "Name", from: provider.name, to: next.name },
      { label: "Photo", from: provider.photoUrl, to: next.photoUrl },
      { label: "Biography (English)", from: provider.bio, to: next.bio },
      { label: "Biography (Turkish)", from: currentBioTr, to: changes.bioTr },
      {
        label: "Specialities",
        from: specialityList(provider.specialityIds, names),
        to: specialityList(next.specialityIds, names),
      },
      {
        label: "Register",
        from: provider.registrationBody,
        to: next.registrationBody,
      },
      {
        label: "Registration number",
        from: provider.registrationNumber,
        to: next.registrationNumber,
      },
      {
        label: "NHS / private",
        from: NHS_STATUS_LABELS[provider.nhsStatus],
        to: NHS_STATUS_LABELS[next.nhsStatus],
      },
      {
        label: "Languages",
        from: languageList(provider.languagesSpoken),
        to: languageList(next.languagesSpoken),
      },
      {
        label: "Qualifications",
        from: provider.qualifications,
        to: next.qualifications,
      },
      {
        label: "Years of experience",
        from: provider.yearsOfExperience,
        to: next.yearsOfExperience,
      },
      { label: "Phone", from: provider.contact.phone, to: next.contact.phone },
      { label: "Email", from: provider.contact.email, to: next.contact.email },
      {
        label: "Website",
        from: provider.contact.website,
        to: next.contact.website,
      },
      {
        label: "Social link",
        from: provider.contact.instagram,
        to: next.contact.instagram,
      },
    ]),
    verifiedRemoved,
  );
  return { verifiedRemoved };
}

export async function saveOrganizationOwnerEdit(
  organization: Organization,
  currentDescriptionTr: string | undefined,
  changes: OrganizationOwnerChanges,
  context: OwnerSaveContext,
): Promise<{ verifiedRemoved: boolean }> {
  const updatedAt = today();
  const logoUrl = await resolvePhoto(
    changes.photo,
    organization.images[0],
    changes.name,
    context.claim.userId,
  );
  // The first image is the logo shown on cards; any others are left alone.
  const images = [
    ...(logoUrl ? [logoUrl] : []),
    ...organization.images.slice(1),
  ];
  const verifiedRemoved =
    organization.verified && changes.name !== organization.name;

  const next = {
    name: changes.name,
    images,
    description: changes.description,
    specialityIds: changes.specialityIds,
    languagesSpoken: changes.languagesSpoken,
    turkishSpeakingStaff: changes.languagesSpoken.includes("tr"),
    nhsStatus: changes.nhsStatus,
    contact: changes.contact,
    openingHours: changes.openingHours,
    googleMapsUrl: changes.googleMapsUrl,
    verified: verifiedRemoved ? false : organization.verified,
    updatedAt,
  };
  organizationSchema.parse({ ...organization, ...next });

  await directus.request(
    updateItem("organizations", organization.id, {
      ...next,
      googleMapsUrl: next.googleMapsUrl ?? null,
    } as Partial<Organization>),
  );
  await writeTranslation(
    "organizations",
    organization.id,
    "description",
    changes.descriptionTr,
  );

  const names = context.specialityNames;
  await recordOwnerEdit(
    context.claim,
    next.name,
    context.profileUrl,
    changedLines([
      { label: "Name", from: organization.name, to: next.name },
      { label: "Logo", from: organization.images[0], to: logoUrl },
      {
        label: "Description (English)",
        from: organization.description,
        to: next.description,
      },
      {
        label: "Description (Turkish)",
        from: currentDescriptionTr,
        to: changes.descriptionTr,
      },
      {
        label: "Specialities",
        from: specialityList(organization.specialityIds, names),
        to: specialityList(next.specialityIds, names),
      },
      {
        label: "NHS / private",
        from: NHS_STATUS_LABELS[organization.nhsStatus],
        to: NHS_STATUS_LABELS[next.nhsStatus],
      },
      {
        label: "Languages",
        from: languageList(organization.languagesSpoken),
        to: languageList(next.languagesSpoken),
      },
      {
        label: "Phone",
        from: organization.contact.phone,
        to: next.contact.phone,
      },
      {
        label: "Email",
        from: organization.contact.email,
        to: next.contact.email,
      },
      {
        label: "Website",
        from: organization.contact.website,
        to: next.contact.website,
      },
      {
        label: "Social link",
        from: organization.contact.instagram,
        to: next.contact.instagram,
      },
      {
        label: "Opening hours",
        from: formatHours(organization.openingHours),
        to: formatHours(next.openingHours),
      },
      {
        label: "Google Maps link",
        from: organization.googleMapsUrl,
        to: next.googleMapsUrl,
      },
    ]),
    verifiedRemoved,
  );
  return { verifiedRemoved };
}
