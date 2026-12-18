"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";

/**
 * Returns the visitor to where they came from (the list, search results or
 * map they were on, at the same scroll position). If they landed here
 * directly — a shared link, a new tab — there's nothing to go back to, so it
 * falls back to `fallbackHref`.
 */
export function BackButton({
  fallbackHref,
  language = DEFAULT_LANGUAGE,
}: {
  fallbackHref: string;
  language?: LanguageCode;
}) {
  const router = useRouter();

  function goBack() {
    const cameFromSite =
      window.history.length > 1 &&
      document.referrer.startsWith(window.location.origin);
    if (cameFromSite) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={goBack}
      className="text-muted-foreground hover:text-foreground -ml-2.5"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {t("back", language)}
    </Button>
  );
}
