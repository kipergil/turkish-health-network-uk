import "server-only";
import { updateItem } from "@directus/sdk";
import {
  getAllOrganizations,
  getAllProviders,
  getAllTurkeyReferrals,
} from "@/lib/data";
import { directus } from "@/lib/directus/client";
import {
  organizationProfileScore,
  primaryOrganizationFor,
  providerProfileScore,
  turkeyReferralProfileScore,
} from "@/lib/profile-score";

type ScoredCollection = "providers" | "organizations" | "turkey_referrals";

interface ScoreChange {
  collection: ScoredCollection;
  id: string;
  score: number;
}

/**
 * Writes each record's calculated profile score to its `profileScore`
 * column in Directus, touching only the records whose stored copy is out of
 * date. The site never reads that column back — it exists so an editor can
 * see the score next to the record and decide whether to override it.
 *
 * Every record is recalculated on each run because one edit can move other
 * records' scores: a practitioner inherits contact details from their
 * practice, so changing a clinic's phone number changes its doctors' scores.
 */
export async function syncProfileScores(): Promise<{
  checked: number;
  updated: number;
}> {
  const [providers, organizations, referrals] = await Promise.all([
    getAllProviders(),
    getAllOrganizations(),
    getAllTurkeyReferrals(),
  ]);
  const organizationById = new Map(
    organizations.map((organization) => [organization.id, organization]),
  );

  const changes: ScoreChange[] = [];
  const check = (
    collection: ScoredCollection,
    record: { id: string; profileScore?: number },
    score: number,
  ) => {
    if (record.profileScore !== score) {
      changes.push({ collection, id: record.id, score });
    }
  };

  for (const provider of providers) {
    check(
      "providers",
      provider,
      providerProfileScore(
        provider,
        primaryOrganizationFor(provider, organizationById),
      ),
    );
  }
  for (const organization of organizations) {
    check(
      "organizations",
      organization,
      organizationProfileScore(organization),
    );
  }
  for (const referral of referrals) {
    check("turkey_referrals", referral, turkeyReferralProfileScore(referral));
  }

  // One at a time: a run after a single edit changes a handful of records,
  // and Directus is a small shared instance.
  for (const change of changes) {
    await directus.request(
      updateItem(change.collection, change.id, { profileScore: change.score }),
    );
  }

  return {
    checked: providers.length + organizations.length + referrals.length,
    updated: changes.length,
  };
}
