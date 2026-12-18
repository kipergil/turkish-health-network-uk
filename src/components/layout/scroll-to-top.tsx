"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Next.js only auto-scrolls to top when the new page's top-level content
 * isn't already within the current (pre-navigation) viewport bounds — so
 * scrolling deep down a long list page before clicking through to a tall
 * detail page can land on the new page mid-scroll instead of at the top.
 * Force it explicitly on every route change rather than relying on that
 * heuristic (html also carries data-scroll-behavior="smooth" in layout.tsx so
 * Next's own scroll-to-top jumps instead of animating). Keyed on pathname only, so query-string-only updates (e.g.
 * filter changes, which intentionally use `scroll={false}`) are unaffected.
 */
export function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.location.hash) return;
    // "instant" bypasses the site's CSS `scroll-smooth`, so it jumps rather than glides.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
