import "server-only";
import {
  createItem,
  deleteItems,
  readItem,
  readItems,
  updateItem,
} from "@directus/sdk";
import { directus } from "@/lib/directus/client";
import { stripNulls } from "@/lib/directus/normalize";
import type {
  OrganizationOwnerChanges,
  ProviderOwnerChanges,
} from "@/lib/owner-edit";
import {
  organizationSchema,
  providerSchema,
  type Organization,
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

export async function saveProviderOwnerEdit(
  provider: Provider,
  changes: ProviderOwnerChanges,
): Promise<void> {
  const updatedAt = today();
  // Check the record that would result before writing it: a value the read
  // schema rejects would take every page that lists providers down with it.
  providerSchema.parse({
    ...provider,
    photoUrl: changes.photoUrl,
    bio: changes.bio,
    qualifications: changes.qualifications,
    yearsOfExperience: changes.yearsOfExperience,
    contact: changes.contact,
    updatedAt,
  });

  await directus.request(
    updateItem("providers", provider.id, {
      // `null` clears the column; `undefined` would leave the old value.
      photoUrl: changes.photoUrl ?? null,
      bio: changes.bio,
      qualifications: changes.qualifications,
      yearsOfExperience: changes.yearsOfExperience ?? null,
      contact: changes.contact,
      updatedAt,
    } as Partial<Provider>),
  );
  await writeTranslation("providers", provider.id, "bio", changes.bioTr);
}

export async function saveOrganizationOwnerEdit(
  organization: Organization,
  changes: OrganizationOwnerChanges,
): Promise<void> {
  const updatedAt = today();
  // The first image is the logo shown on cards; any others are left alone.
  const images = [
    ...(changes.logoUrl ? [changes.logoUrl] : []),
    ...organization.images.slice(1),
  ];
  organizationSchema.parse({
    ...organization,
    images,
    description: changes.description,
    contact: changes.contact,
    openingHours: changes.openingHours,
    googleMapsUrl: changes.googleMapsUrl,
    updatedAt,
  });

  await directus.request(
    updateItem("organizations", organization.id, {
      images,
      description: changes.description,
      contact: changes.contact,
      openingHours: changes.openingHours,
      googleMapsUrl: changes.googleMapsUrl ?? null,
      updatedAt,
    } as Partial<Organization>),
  );
  await writeTranslation(
    "organizations",
    organization.id,
    "description",
    changes.descriptionTr,
  );
}
