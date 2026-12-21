import Link from "next/link";
import { QuickSearchForm } from "@/components/search/quick-search-form";
import {
  DIRECTORY_NAV_GROUPS,
  DIRECTORY_NAV_ITEMS,
  type NavGroup,
} from "@/lib/constants/nav";
import { cn } from "@/lib/utils";

export interface HeroSpecialityLink {
  label: string;
  href: string;
  count: number;
}

/** The board's two columns; any other section runs full width beneath them. */
const BOARD_COLUMNS: NavGroup[][] = [
  ["Practitioners"],
  ["Specialists", "Places"],
];
const BOARD_COLUMN_GROUPS = new Set(BOARD_COLUMNS.flat());

/**
 * The homepage opening: what the directory is, a search box, and — on wide
 * screens — the directory itself as a board of sections with live counts,
 * so the first screen already takes the visitor somewhere. On narrower
 * screens the board gives way to the larger "Browse by category" tiles that
 * follow the hero.
 */
export function HomeHero({
  practitionerCount,
  placeCount,
  cityCount,
  countByHref,
  specialityLinks,
}: {
  practitionerCount: number;
  placeCount: number;
  cityCount: number;
  /** Number of entries behind each directory section, keyed by its href. */
  countByHref: ReadonlyMap<string, number>;
  specialityLinks: HeroSpecialityLink[];
}) {
  return (
    <section className="border-border bg-hero-pattern relative isolate overflow-hidden border-b">
      <div className="animate-fade-up mx-auto grid max-w-6xl items-center gap-x-12 gap-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:py-14">
        <div>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Turkish-speaking healthcare, across the UK.
          </h1>
          <p className="text-muted-foreground mt-4 max-w-xl text-lg text-pretty">
            Doctors, dentists, psychologists, clinics and pharmacies where you
            can be seen in Turkish, recommended by the community.
          </p>
          <p className="mt-2 font-medium tabular-nums">
            {practitionerCount} practitioners and {placeCount} places in{" "}
            {cityCount} cities.
          </p>

          <QuickSearchForm prominent className="mt-6 max-w-xl" />

          {specialityLinks.length > 0 ? (
            <nav aria-label="Common specialities" className="mt-5 max-w-xl">
              <ul className="flex flex-wrap items-center gap-2">
                {specialityLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="border-border bg-card hover:border-primary/50 hover:text-primary focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-none pointer-coarse:h-10"
                    >
                      {link.label}
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {link.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <nav
          aria-label="Directory"
          className="border-border bg-card hidden rounded-2xl border p-3 shadow-sm lg:block"
        >
          <div className="grid grid-cols-2 gap-x-2">
            {BOARD_COLUMNS.map((groups, columnIndex) => (
              <div
                key={groups.join("-")}
                className={cn(
                  "flex flex-col gap-3",
                  columnIndex > 0 && "border-border border-l pl-2",
                )}
              >
                {groups.map((group) => (
                  <BoardGroup
                    key={group}
                    group={group}
                    countByHref={countByHref}
                  />
                ))}
              </div>
            ))}
          </div>
          {DIRECTORY_NAV_GROUPS.filter(
            (group) => !BOARD_COLUMN_GROUPS.has(group),
          ).map((group) => (
            <div key={group} className="border-border mt-3 border-t pt-2">
              <BoardGroup group={group} countByHref={countByHref} />
            </div>
          ))}
        </nav>
      </div>
    </section>
  );
}

function BoardGroup({
  group,
  countByHref,
}: {
  group: NavGroup;
  countByHref: ReadonlyMap<string, number>;
}) {
  return (
    <div>
      <h2 className="text-muted-foreground px-2 pt-1 pb-1.5 text-xs font-medium">
        {group}
      </h2>
      <ul>
        {DIRECTORY_NAV_ITEMS.filter((item) => item.group === group).map(
          (item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group hover:bg-accent focus-visible:ring-ring/50 flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-none"
              >
                <item.icon
                  className="text-primary size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="text-muted-foreground group-hover:text-foreground text-xs tabular-nums">
                  {countByHref.get(item.href) ?? ""}
                </span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
