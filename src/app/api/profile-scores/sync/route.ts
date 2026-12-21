import { syncProfileScores } from "@/lib/profile-score-sync";

/**
 * Called by a Directus Flow whenever a provider, organization or Turkey
 * referral is created or edited, so the `profileScore` an editor sees in
 * Directus catches up within a moment of saving.
 *
 * Deliberately takes no input and needs no secret: it only ever writes
 * scores calculated from the directory's own records, so a stray call can
 * do nothing but confirm they are already correct. Writing a score makes
 * Directus call this again; that second run finds nothing to change and the
 * loop ends there.
 */
export async function POST() {
  try {
    return Response.json(await syncProfileScores());
  } catch (error) {
    console.error("Profile score sync failed", error);
    return Response.json({ error: "Sync failed" }, { status: 500 });
  }
}
