import Link from "next/link";
import { Building2, User } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LanguageIndicator } from "@/components/shared/language-indicator";
import { TurkishSpeakingBadge } from "@/components/shared/turkish-speaking-badge";
import { Badge } from "@/components/ui/badge";
import { NhsStatusBadge } from "@/components/shared/nhs-status-badge";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import type { DirectoryEntry } from "@/lib/directory";

export function DirectoryResultCard({
  entry,
  language = DEFAULT_LANGUAGE,
}: {
  entry: DirectoryEntry;
  language?: LanguageCode;
}) {
  const Icon = entry.kind === "provider" ? User : Building2;
  const visibleSpecialities = entry.specialities.slice(0, 2);
  const hiddenCount = entry.specialities.length - visibleSpecialities.length;

  return (
    <Card className="hover:border-primary/30 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <div
          className={`bg-muted flex aspect-square size-14 shrink-0 items-center justify-center sm:size-16 ${entry.kind === "provider" ? "rounded-full" : "rounded-xl"}`}
        >
          <Icon className="text-muted-foreground size-6" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={entry.href}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {entry.name}
            </Link>
          </h3>
          <p className="text-muted-foreground text-sm">
            {entry.categoryLabel} · {entry.city}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <NhsStatusBadge status={entry.nhsStatus} language={language} />
          {entry.turkishSpeaking ? (
            <TurkishSpeakingBadge language={language} />
          ) : null}
          {visibleSpecialities.map((name) => (
            <Badge key={name} variant="outline" className="h-6 text-xs">
              {name}
            </Badge>
          ))}
          {hiddenCount > 0 ? (
            <Badge variant="outline" className="h-6 text-xs">
              +{hiddenCount}
            </Badge>
          ) : null}
          {entry.languagesSpoken.length > 0 ? (
            <LanguageIndicator
              languages={entry.languagesSpoken}
              className="static ml-auto"
            />
          ) : null}
        </div>
        <p className="text-foreground/90 line-clamp-2 text-sm">
          {entry.summary}
        </p>
      </CardContent>
    </Card>
  );
}
