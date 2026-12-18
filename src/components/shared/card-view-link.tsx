import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";

/**
 * The one action on a directory card: a clear "View" button that opens the
 * detail page. (Call, directions and the rest live on the detail page.) The
 * whole card is already a stretched link; this makes that obvious.
 */
export function CardViewLink({
  href,
  language = DEFAULT_LANGUAGE,
}: {
  href: string;
  language?: LanguageCode;
}) {
  return (
    <div className="relative z-10 border-t pt-3">
      <Button
        asChild
        variant="outline"
        size="sm"
        className="h-9 w-full rounded-full px-4 text-sm sm:w-auto pointer-coarse:h-11"
      >
        <Link href={href}>
          {t("card_view", language)}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
