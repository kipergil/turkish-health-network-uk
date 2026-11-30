import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        suppressHydrationWarning
      >
        <head>
          {/*
            Umami: page views only, no user content/names/search terms
            sent. A plain native <script> in a literal <head> element —
            Next.js merges this into the document's <head> on every
            page — rather than next/script, whose App Router strategies
            inject via a client-side `__next_s` bootstrap instead of a
            literal tag in the server-rendered HTML.
          */}
          <script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id="1d35ea48-555f-4cbd-9ba6-283cf74f6d01"
            data-domains="turkish-health-network-uk.vercel.app"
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
          <TooltipProvider>
            <ScrollToTop />
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </TooltipProvider>
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
