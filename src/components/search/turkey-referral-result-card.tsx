import { AtSign, Globe, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { VerifiedStamp } from "@/components/shared/verified-stamp";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { initialsFor } from "@/lib/initials";
import type { TurkeyReferral } from "@/lib/schemas/turkey-referral";

/**
 * A trimmed-down, plain (non-async) sibling of TurkeyReferralCard for the
 * client-side search results tree — the original uses async server
 * subcomponents (DirectusEditLink, GoogleSearchLink) that can't render
 * inside client code, so this one skips the admin-edit and Google-search
 * fallback links and takes `language` as a prop instead of self-fetching.
 */
export function TurkeyReferralResultCard({
  referral,
  language = DEFAULT_LANGUAGE,
}: {
  referral: TurkeyReferral;
  language?: LanguageCode;
}) {
  return (
    <Card className="hover:border-primary/30 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <Avatar className="size-14 shrink-0 sm:size-16">
          {referral.photoUrl ? (
            <AvatarImage
              src={referral.photoUrl}
              alt=""
              className="object-cover"
            />
          ) : null}
          <AvatarFallback className="bg-muted text-foreground text-base font-medium">
            {initialsFor(referral.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            {referral.title ? `${referral.title} ` : ""}
            {referral.name}
          </h3>
          <p className="text-muted-foreground text-sm">
            {referral.specialityText} · {referral.city}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {referral.verified ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <VerifiedStamp language={language} />
          </div>
        ) : null}
        {referral.affiliation ? (
          <p className="text-muted-foreground line-clamp-2 text-sm">
            {referral.affiliation}
          </p>
        ) : null}
        {referral.notes ? (
          <p className="text-foreground/90 line-clamp-2 text-sm">
            {referral.notes}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {referral.phone ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a href={`tel:${referral.phone}`}>
                <Phone aria-hidden="true" />
                {referral.phone}
              </a>
            </Button>
          ) : null}
          {referral.website ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a
                href={referral.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Globe aria-hidden="true" />
                Website
              </a>
            </Button>
          ) : null}
          {referral.instagram ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <a
                href={referral.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <AtSign aria-hidden="true" />
                Instagram
              </a>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
