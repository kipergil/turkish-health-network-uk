import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Insurance } from "@/lib/schemas/insurance";

const INSURANCE_KIND_LABELS: Record<Insurance["kind"], string> = {
  "private-health-insurance": "Private health insurance",
  "cash-plan": "Cash plan",
  "nhs-scheme": "NHS scheme",
};

export function InsuranceCard({ insurance }: { insurance: Insurance }) {
  return (
    <Card className="hover:border-primary/30 relative h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="flex items-start gap-3 space-y-0 sm:gap-4">
        <div className="bg-muted flex aspect-square size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:size-16">
          {insurance.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={insurance.logoUrl}
              alt=""
              className="size-full object-contain p-1"
            />
          ) : (
            <ShieldCheck
              className="text-muted-foreground size-6"
              aria-hidden="true"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold break-words">
            <Link
              href={`/insurance/${insurance.slug}`}
              className="focus-visible:ring-ring/50 rounded-sm after:absolute after:inset-0 hover:underline focus-visible:ring-3 focus-visible:outline-none"
            >
              {insurance.name}
            </Link>
          </h3>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="h-6 text-xs">
            {INSURANCE_KIND_LABELS[insurance.kind]}
          </Badge>
        </div>
        <p className="text-foreground/90 line-clamp-2 text-sm">
          {insurance.description}
        </p>
      </CardContent>
    </Card>
  );
}
