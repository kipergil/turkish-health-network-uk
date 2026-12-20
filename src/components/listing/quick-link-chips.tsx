import Link from "next/link";
import { cn } from "@/lib/utils";

export interface QuickLink {
  label: string;
  href: string;
  count: number;
  active?: boolean;
}

/**
 * A row of plain links that each narrow the listing (by speciality, for
 * example). Being real links rather than a script-driven control, they
 * work without JavaScript and give crawlers a path to every filtered view.
 */
export function QuickLinkChips({
  label,
  links,
}: {
  label: string;
  links: readonly QuickLink[];
}) {
  if (links.length <= 1) return null;
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={link.active ? "true" : undefined}
              scroll={false}
              className={cn(
                "focus-visible:ring-ring/50 inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-none",
                link.active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-primary/40 hover:bg-accent",
              )}
            >
              {link.label}
              <span
                className={cn(
                  "text-xs tabular-nums",
                  link.active
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground",
                )}
              >
                {link.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
