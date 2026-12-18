import Link from "next/link";
import { HeartPulse, Menu, Phone, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { QuickSearchForm } from "@/components/search/quick-search-form";
import { PrimaryNavLinks } from "@/components/layout/primary-nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import {
  DIRECTORY_NAV_GROUPS,
  DIRECTORY_NAV_ITEMS,
  MEMBER_NAV_ITEMS,
  UTILITY_NAV_ITEMS,
  resolveNavLabel,
} from "@/lib/constants/nav";
import { SITE_NAME, SITE_NAME_SHORT } from "@/lib/constants/site";
import { isAdmin } from "@/lib/admin";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { t } from "@/lib/i18n/messages";

const DIRECTORY_SECTIONS = DIRECTORY_NAV_GROUPS.map((group) => ({
  group,
  items: DIRECTORY_NAV_ITEMS.filter((item) => item.group === group),
})).filter((section) => section.items.length > 0);

export async function SiteHeader() {
  const [currentLanguage, isAdminUser] = await Promise.all([
    getCurrentLanguage(),
    isAdmin(),
  ]);

  return (
    <header className="border-border bg-background/85 supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={SITE_NAME}
          className="focus-visible:ring-ring/50 flex min-w-0 shrink items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:outline-none sm:shrink-0"
        >
          <span className="from-primary text-primary-foreground shadow-primary/30 flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br to-blue-700 shadow-sm dark:to-blue-900">
            <HeartPulse className="size-5" aria-hidden="true" />
          </span>
          <span className="text-foreground truncate text-sm leading-tight font-semibold tracking-tight sm:hidden">
            {SITE_NAME_SHORT}
          </span>
          <span className="text-foreground hidden text-base leading-tight font-semibold tracking-tight sm:inline">
            {SITE_NAME}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="font-medium">
                {t("nav_directory", currentLanguage)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              {DIRECTORY_SECTIONS.map((section) => (
                <DropdownMenuGroup key={section.group}>
                  <DropdownMenuLabel className="text-sm font-semibold">
                    {section.group}
                  </DropdownMenuLabel>
                  {section.items.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        href={item.href}
                        className="min-h-9 gap-2.5 text-sm font-medium"
                      >
                        <item.icon
                          className="text-primary size-4"
                          aria-hidden="true"
                        />
                        <span>{resolveNavLabel(item, currentLanguage)}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <PrimaryNavLinks
            items={UTILITY_NAV_ITEMS.map((item) => ({
              label: resolveNavLabel(item, currentLanguage),
              href: item.href,
            }))}
          />
        </nav>

        <QuickSearchForm compact className="hidden md:flex md:w-48 lg:w-64" />

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-11 md:hidden"
          >
            <Link href="/search" aria-label={t("nav_search", currentLanguage)}>
              <Search className="size-5" aria-hidden="true" />
            </Link>
          </Button>
          <LanguageSwitcher current={currentLanguage} />
          <UserMenu language={currentLanguage} isAdminUser={isAdminUser} />

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-11 md:hidden"
                aria-label={t("open_menu", currentLanguage)}
              >
                <Menu className="size-6" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[min(22rem,100vw)] flex-col gap-0 p-0"
            >
              <SheetHeader className="border-border border-b pb-4">
                <SheetTitle className="flex items-center gap-2.5 text-left text-base font-semibold">
                  <span className="from-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg bg-gradient-to-br to-blue-700 dark:to-blue-900">
                    <HeartPulse className="size-4" aria-hidden="true" />
                  </span>
                  {SITE_NAME}
                </SheetTitle>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-4 py-4">
                <p className="text-muted-foreground mb-2 px-1 text-sm font-semibold">
                  {t("nav_your_account_heading", currentLanguage)}
                </p>
                <nav
                  aria-label="Account"
                  className="mb-6 flex flex-col gap-0.5"
                >
                  {MEMBER_NAV_ITEMS.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        className="border-primary/30 bg-primary/5 hover:bg-primary/10 focus-visible:ring-ring/50 flex min-h-11 items-center gap-3 rounded-lg border px-2.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-none"
                      >
                        <item.icon
                          className="text-primary size-4.5"
                          aria-hidden="true"
                        />
                        {resolveNavLabel(item, currentLanguage)}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>

                <p className="text-muted-foreground mb-2 px-1 text-sm font-semibold">
                  {t("nav_directory_heading", currentLanguage)}
                </p>
                <nav aria-label="Directory" className="flex flex-col gap-4">
                  {DIRECTORY_SECTIONS.map((section) => (
                    <div key={section.group}>
                      <p className="text-muted-foreground mb-1 px-1 text-sm font-semibold">
                        {section.group}
                      </p>
                      <ul className="flex flex-col gap-1">
                        {section.items.map((item) => (
                          <li key={item.href}>
                            <SheetClose asChild>
                              <Link
                                href={item.href}
                                className="border-border hover:border-primary/40 hover:bg-accent focus-visible:ring-ring/50 flex min-h-11 items-start gap-3 rounded-lg border p-2.5 transition-colors focus-visible:ring-3 focus-visible:outline-none"
                              >
                                <item.icon
                                  className="text-primary mt-0.5 size-4.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="flex min-w-0 flex-col">
                                  <span className="text-sm font-medium">
                                    {resolveNavLabel(item, currentLanguage)}
                                  </span>
                                  <span className="text-muted-foreground text-sm leading-snug">
                                    {item.description}
                                  </span>
                                </span>
                              </Link>
                            </SheetClose>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>

                <p className="text-muted-foreground mt-6 mb-2 px-1 text-sm font-semibold">
                  {t("nav_explore_heading", currentLanguage)}
                </p>
                <nav aria-label="Explore" className="flex flex-col gap-0.5">
                  {UTILITY_NAV_ITEMS.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        className="hover:bg-accent focus-visible:ring-ring/50 flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:outline-none"
                      >
                        <item.icon
                          className="text-muted-foreground size-4.5"
                          aria-hidden="true"
                        />
                        {resolveNavLabel(item, currentLanguage)}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </div>

              <Separator />
              <div className="text-muted-foreground flex items-start gap-2.5 px-4 py-4 text-sm">
                <Phone
                  className="text-primary mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  Medical emergency? Call{" "}
                  <strong className="text-foreground">999</strong>. For
                  non-emergency NHS advice, call{" "}
                  <strong className="text-foreground">111</strong> or visit{" "}
                  <a
                    href="https://111.nhs.uk"
                    className="text-primary hover:underline"
                  >
                    111.nhs.uk
                  </a>
                  .
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
