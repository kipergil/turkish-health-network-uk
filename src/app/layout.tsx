import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { SiteHeader } from "@/components/layout/site-header";
import { ActionCounter } from "@/components/analytics/action-counter";
import { SiteFooter } from "@/components/layout/site-footer";
import { getCurrentLanguage } from "@/lib/i18n/current-language";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/constants/site";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// `cover` lets the mobile contact bar use env(safe-area-inset-bottom) on iOS.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  // Optional ownership tags for Google Search Console and Bing Webmaster
  // Tools. Both also accept a DNS record instead, in which case these stay
  // unset and nothing is rendered.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getCurrentLanguage();

  return (
    <ClerkProvider>
      <html
        lang={language}
        data-scroll-behavior="smooth"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        suppressHydrationWarning
      >
        <head>
          {/*
            Umami: page views and anonymous counts of key actions (see
            lib/track.ts), no user content/names/search terms sent. A plain native <script> in a literal <head> element —
            Next.js merges this into the document's <head> on every
            page — rather than next/script, whose App Router strategies
            inject via a client-side `__next_s` bootstrap instead of a
            literal tag in the server-rendered HTML.
          */}
          <script
            async
            src="https://umami-kips-u25134.vm.elestio.app/script.js"
            data-website-id="10145c88-2797-4891-96de-e4e0e3b89bac"
            data-domains="www.turkish-health-uk.xyz,turkish-health-uk.xyz"
            data-exclude-search="true"
          />
          {/*
            Feedback widget. Same literal-<head>-script approach as Umami
            above, not next/script: the App Router's loading strategies
            (afterInteractive included) inject via a client-side bootstrap
            rather than a literal tag in the server-rendered HTML, which
            fails the "appears in the built HTML" check either way.
            data-trigger="none" hides its own floating button (no fixed
            overlays on detail pages); the widget is opened instead from
            the footer link via [data-feedback-open], which this script
            listens for.
          */}
          <script
            defer
            src="https://kipergil.github.io/feedback/feedback.js?v=1"
            data-endpoint="https://directus-kips-u25134.vm.elestio.app"
            data-app="Turkish Health UK"
            data-trigger="none"
          />
        </head>
        <body className="bg-background text-foreground flex min-h-full flex-col">
          {/*
            Theme is class-based (`.dark`) rather than driven purely by the
            `prefers-color-scheme` media query, so a manual dark-mode toggle
            can be added later without a token rewrite. Until that toggle
            exists, this applies the class from system preference, run
            before hydration so there's no flash of the wrong theme.
          */}
          <Script id="theme-init" strategy="beforeInteractive">
            {`
              try {
                var isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                document.documentElement.classList.toggle("dark", isDark);
              } catch (e) {}
            `}
          </Script>
          <a
            href="#main-content"
            className="focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <ActionCounter />
          <TooltipProvider>
            <ScrollToTop />
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </TooltipProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
