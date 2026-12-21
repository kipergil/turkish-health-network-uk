import type { ContactInfo, GeoPoint } from "@/lib/schemas/common";
import type { Organization } from "@/lib/schemas/organization";
import type { Provider } from "@/lib/schemas/provider";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";

/**
 * Profile score: how much a visitor can actually learn from, and do with, a
 * listing — a photo to recognise, a way to get in touch, somewhere to go.
 * The site derives it from the record on every read, so the order of a
 * listing can never drift from the data; a copy is written back to Directus
 * (lib/profile-score-sync.ts) only so editors can see it there. Listings are
 * ordered by it by default, which puts the most useful profiles first and
 * gives the thinnest ones a reason to be filled in.
 *
 * Each list of signals adds up to 100.
 */
export interface ScoreSignal {
  /** What the signal checks, for anyone reading a breakdown. */
  label: string;
  points: number;
  met: boolean;
}

/** A description long enough to say something beyond the name and role. */
const MEANINGFUL_TEXT_LENGTH = 120;

function hasText(value: string | undefined): boolean {
  return !!value && value.trim().length > 0;
}

function isKnownGeo(geo: GeoPoint | undefined): boolean {
  return (
    !!geo &&
    Number.isFinite(geo.lat) &&
    Number.isFinite(geo.lng) &&
    !(geo.lat === 0 && geo.lng === 0)
  );
}

function total(signals: readonly ScoreSignal[]): number {
  return signals.reduce(
    (sum, signal) => sum + (signal.met ? signal.points : 0),
    0,
  );
}

/**
 * A practitioner's contact details fall back to their main practice's, the
 * same way the profile page shows them — what counts is whether the visitor
 * ends up with a number to call, not which record it was typed into.
 */
export function providerScoreSignals(
  provider: Provider,
  primaryOrganization: Organization | undefined,
): ScoreSignal[] {
  const contact: ContactInfo = {
    ...primaryOrganization?.contact,
    ...provider.contact,
  };
  const hasOpeningHours =
    provider.openingHours.length > 0 ||
    (primaryOrganization?.openingHours.length ?? 0) > 0;

  return [
    { label: "Photo", points: 20, met: hasText(provider.photoUrl) },
    { label: "Website", points: 12, met: hasText(contact.website) },
    {
      label: "Practice address",
      points: 12,
      met: primaryOrganization !== undefined,
    },
    { label: "Phone", points: 10, met: hasText(contact.phone) },
    { label: "Social media", points: 8, met: hasText(contact.instagram) },
    {
      label: "Biography",
      points: 8,
      met: provider.bio.trim().length >= MEANINGFUL_TEXT_LENGTH,
    },
    {
      label: "Registration number",
      points: 8,
      met: hasText(provider.registrationNumber),
    },
    { label: "Email", points: 5, met: hasText(contact.email) },
    {
      label: "Map location",
      points: 5,
      met:
        isKnownGeo(primaryOrganization?.geo) || hasText(provider.googleMapsUrl),
    },
    { label: "Speciality", points: 4, met: provider.specialityIds.length > 0 },
    {
      label: "Qualifications",
      points: 4,
      met: provider.qualifications.length > 0,
    },
    { label: "Opening hours", points: 4, met: hasOpeningHours },
  ];
}

export function providerProfileScore(
  provider: Provider,
  primaryOrganization: Organization | undefined,
): number {
  return total(providerScoreSignals(provider, primaryOrganization));
}

/** Every organization has an address, so the score looks at what surrounds it. */
export function organizationScoreSignals(
  organization: Organization,
): ScoreSignal[] {
  const { contact } = organization;

  return [
    {
      label: "Logo or photo",
      points: 20,
      met: hasText(organization.images[0]),
    },
    { label: "Website", points: 14, met: hasText(contact.website) },
    { label: "Phone", points: 12, met: hasText(contact.phone) },
    { label: "Map location", points: 10, met: isKnownGeo(organization.geo) },
    {
      label: "Opening hours",
      points: 10,
      met: organization.openingHours.length > 0,
    },
    { label: "Social media", points: 8, met: hasText(contact.instagram) },
    {
      label: "Description",
      points: 8,
      met: organization.description.trim().length >= MEANINGFUL_TEXT_LENGTH,
    },
    { label: "Email", points: 5, met: hasText(contact.email) },
    {
      label: "Google Maps link",
      points: 5,
      met: hasText(organization.googleMapsUrl),
    },
    {
      label: "Specialities",
      points: 4,
      met: organization.specialityIds.length > 0,
    },
    {
      label: "Accepted insurers",
      points: 4,
      met: organization.insuranceIds.length > 0,
    },
  ];
}

export function organizationProfileScore(organization: Organization): number {
  return total(organizationScoreSignals(organization));
}

export function turkeyReferralScoreSignals(
  referral: TurkeyReferral,
): ScoreSignal[] {
  return [
    { label: "Photo", points: 25, met: hasText(referral.photoUrl) },
    { label: "Website", points: 20, met: hasText(referral.website) },
    {
      label: "Hospital or clinic",
      points: 20,
      met: hasText(referral.affiliation),
    },
    { label: "Phone", points: 15, met: hasText(referral.phone) },
    { label: "Social media", points: 10, met: hasText(referral.instagram) },
    { label: "Notes", points: 10, met: hasText(referral.notes) },
  ];
}

export function turkeyReferralProfileScore(referral: TurkeyReferral): number {
  return total(turkeyReferralScoreSignals(referral));
}

/** A practitioner's main practice: the first organization on the record that exists. */
export function primaryOrganizationFor(
  provider: Pick<Provider, "organizationIds">,
  organizationById: ReadonlyMap<string, Organization>,
): Organization | undefined {
  return provider.organizationIds
    .map((id) => organizationById.get(id))
    .find((organization) => organization !== undefined);
}

/**
 * Orders by score, best first. An editor's `scoreOverride` replaces the
 * calculated score, so a number above 100 pins a record to the top of its
 * list and a low one sinks it. Ties go to verified entries, then by name, so
 * the order is the same on every request.
 */
export function sortByProfileScore<
  T extends { name: string; verified: boolean; scoreOverride?: number },
>(items: readonly T[], scoreOf: (item: T) => number): T[] {
  const scored = items.map((item) => ({
    item,
    score: item.scoreOverride ?? scoreOf(item),
  }));
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      Number(b.item.verified) - Number(a.item.verified) ||
      a.item.name.localeCompare(b.item.name),
  );
  return scored.map(({ item }) => item);
}
