import { ArrowRight } from "lucide-react";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";

/**
 * The foot of a directory card: a cue that the card opens a profile.
 * Calling, directions and the rest live on the profile itself, so the card
 * stays a single, uncluttered link. The whole card is already one stretched
 * link, which is why this is a visual cue only (`aria-hidden`).
 */
export function CardActions({
  language = DEFAULT_LANGUAGE,
}: {
  language?: LanguageCode;
}) {
  return (
    <div className="mt-auto flex justify-end border-t pt-3">
      <span
        aria-hidden="true"
        className="text-primary inline-flex items-center gap-1 text-sm font-medium"
      >
        {t("card_view_profile", language)}
        <ArrowRight className="size-4" />
      </span>
    </div>
  );
}
