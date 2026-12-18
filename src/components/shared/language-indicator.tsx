import { LANGUAGE_LABELS, type LanguageCode } from "@/lib/constants/languages";
import { cn } from "@/lib/utils";

const LANGUAGE_FLAGS: Record<LanguageCode, string> = {
  en: "🇬🇧",
  tr: "🇹🇷",
  ar: "🇸🇦",
  el: "🇬🇷",
  bg: "🇧🇬",
  ro: "🇷🇴",
  pl: "🇵🇱",
  ur: "🇵🇰",
  so: "🇸🇴",
};

/**
 * Compact language row anchored to a card's bottom-right corner by default.
 * Each language shows a flag plus a short visible code (TR · EN) so it reads
 * on touch devices without hover; a full-name list is kept for screen readers.
 * Pass `className="static"` to flow it inline (e.g. inside an action row).
 */
export function LanguageIndicator({
  languages,
  className,
}: {
  languages: readonly LanguageCode[];
  className?: string;
}) {
  if (languages.length === 0) return null;

  const label = languages.map((code) => LANGUAGE_LABELS[code]).join(", ");

  return (
    <div
      className={cn(
        "text-muted-foreground absolute right-3 bottom-3 flex flex-wrap items-center justify-end gap-x-1.5 text-xs leading-none",
        className,
      )}
      title={label}
    >
      <span
        aria-hidden="true"
        className="flex flex-wrap items-center gap-x-1.5"
      >
        {languages.map((code, index) => (
          <span key={code} className="inline-flex items-center gap-1">
            {index > 0 ? <span className="opacity-50">·</span> : null}
            <span className="text-sm">{LANGUAGE_FLAGS[code]}</span>
            <span className="font-medium tracking-wide uppercase">{code}</span>
          </span>
        ))}
      </span>
      <span className="sr-only">Speaks {label}</span>
    </div>
  );
}
