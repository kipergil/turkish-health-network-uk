import Link from "next/link";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import { Coffee, HeartPulse, Info, MessageCircle } from "lucide-react";
import {
  PROVIDER_NAV_ITEMS,
  ORGANIZATION_NAV_ITEMS,
  NHS_BENEFITS_GUIDE_NAV_ITEM,
  UTILITY_NAV_ITEMS,
  NHS_DOCTORS_NAV_ITEM,
  PSYCHIATRISTS_NAV_ITEM,
  GYNAECOLOGISTS_NAV_ITEM,
  TURKEY_REFERRALS_NAV_ITEM,
} from "@/lib/constants/nav";
import { Button } from "@/components/ui/button";
import { KOFI_URL, SITE_NAME, SITE_TAGLINE } from "@/lib/constants/site";

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const language = await getCurrentLanguage();

  return (
    <footer className="border-border bg-muted/50 border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="from-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg bg-gradient-to-br to-blue-700 dark:to-blue-900">
              <HeartPulse className="size-4.5" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              {SITE_NAME}
            </span>
          </Link>
          <p className="text-muted-foreground mt-3 max-w-xs text-sm">
            {SITE_TAGLINE}
          </p>
          <p className="text-muted-foreground mt-4 text-sm">
            Medical emergency? Call{" "}
            <a
              href="tel:999"
              className="text-primary font-medium hover:underline"
            >
              999
            </a>
            . Non-emergency NHS advice:{" "}
            <a
              href="tel:111"
              className="text-primary font-medium hover:underline"
            >
              111
            </a>
            .
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={KOFI_URL} target="_blank" rel="noopener noreferrer">
                <Coffee className="size-4 text-[#FF5E5B]" aria-hidden="true" />
                Support on Ko-fi
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-feedback-open
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Send feedback
            </Button>
          </div>
        </div>

        <nav aria-label="Practitioners">
          <h2 className="text-foreground text-sm font-semibold">
            Practitioners
          </h2>
          <ul className="mt-3 flex flex-col gap-1 text-sm">
            {PROVIDER_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={NHS_DOCTORS_NAV_ITEM.href}
                className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
              >
                {NHS_DOCTORS_NAV_ITEM.label}
              </Link>
            </li>
            <li>
              <Link
                href={PSYCHIATRISTS_NAV_ITEM.href}
                className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
              >
                {PSYCHIATRISTS_NAV_ITEM.label}
              </Link>
            </li>
            <li>
              <Link
                href={GYNAECOLOGISTS_NAV_ITEM.href}
                className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
              >
                {GYNAECOLOGISTS_NAV_ITEM.label}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Places">
          <h2 className="text-foreground text-sm font-semibold">Places</h2>
          <ul className="mt-3 flex flex-col gap-1 text-sm">
            {ORGANIZATION_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={TURKEY_REFERRALS_NAV_ITEM.href}
                className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
              >
                {TURKEY_REFERRALS_NAV_ITEM.label}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Explore">
          <h2 className="text-foreground text-sm font-semibold">Explore</h2>
          <ul className="mt-3 flex flex-col gap-1 text-sm">
            {[...UTILITY_NAV_ITEMS, NHS_BENEFITS_GUIDE_NAV_ITEM].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-muted-foreground hover:text-primary inline-flex min-h-9 items-center text-sm font-medium transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-border border-t px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3">
          <div className="border-primary/20 bg-primary/5 text-foreground flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-relaxed">
            <Info
              className="text-primary mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {/*
              One language at a time, matching the page: showing both made
              every English page carry a block of Turkish (and the reverse).
              The wording also says what the "Verified" mark does and does
              not mean, since a flat "nothing here is verified" contradicted
              the mark shown on checked profiles.
            */}
            {language === "tr" ? (
              <p lang="tr">
                Bu sitedeki kişi ve kurumlar, WhatsApp üzerinden paylaşılan
                arkadaş tavsiyelerinden derlenmiştir. Çoğu kontrol edilmemiştir;
                &ldquo;Doğrulanmış&rdquo; işareti yalnızca bilgilerin kamuya
                açık bir kaynakla karşılaştırıldığını gösterir, tavsiye anlamına
                gelmez. Site tıbbi tavsiye değildir; lütfen kendi araştırmanızı
                yapın ve buradaki bilgilere güvenmeyin.{" "}
                <Link
                  href="/terms"
                  className="text-primary font-medium underline"
                >
                  Koşullar ve sorumluluk reddi
                </Link>
              </p>
            ) : (
              <p>
                Listings come from friends&apos; recommendations shared on
                WhatsApp. Most have not been checked; a Verified mark means only
                that the details were compared with a public source, not that we
                recommend anyone. This site is not medical advice. Do your own
                research and do not rely on anything written here.{" "}
                <Link
                  href="/terms"
                  className="text-primary font-medium underline"
                >
                  Terms &amp; disclaimer
                </Link>
              </p>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            © {year} {SITE_NAME}. Community-maintained, open-source directory.{" "}
            <Link href="/terms" className="hover:text-primary underline">
              Terms &amp; disclaimer
            </Link>
            {" · "}
            <Link href="/privacy" className="hover:text-primary underline">
              Privacy policy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
