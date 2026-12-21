import { z } from "zod";
import { favoriteSubjectKindSchema } from "@/lib/schemas/favorite";

/**
 * One saved change by an owner to their listing. Owners' edits go live
 * without review, so this is the record of what they did: written by the
 * site on every save that changed something, emailed to the admin by a
 * Directus Flow, and kept as a history an editor can read back.
 *
 * `summary` is HTML the site builds itself, with every value escaped.
 */
export const ownerEditLogSchema = z.object({
  id: z.string().min(1),
  claimId: z.string().min(1),
  subjectKind: favoriteSubjectKindSchema,
  subjectId: z.string().min(1),
  subjectName: z.string().min(1),
  profileUrl: z.string().min(1),
  userId: z.string().min(1),
  ownerEmail: z.string().min(1),
  summary: z.string().min(1),
  verifiedRemoved: z.boolean().default(false),
  createdAt: z.string().min(1),
});

export type OwnerEditLog = z.infer<typeof ownerEditLogSchema>;
