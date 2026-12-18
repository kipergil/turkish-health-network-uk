"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Next.js only auto-scrolls to top when the new page's top-level content
 * isn't already within the current (pre-navigation) viewport bounds — so
 * scrolling deep down a long list page before clicking through to a tall
 * detail page can land on the new page mid-scroll instead of at the top.
 * Force it explicitly on forward navigations rather than relying on that
 * heuristic (html also carries data-scroll-behavior="smooth" in layout.tsx so
 * Next's own scroll-to-top jumps instead of animating).
 *
 * Back/forward navigations (the browser buttons or the Back button) are left
 * alone: the router restores the previous scroll position there, which is
 * exactly where the visitor left off. Keyed on pathname only, so
 * query-string-only updates (e.g. filter changes, which intentionally use
 * `scroll: false`) are unaffected.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const traversal = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      traversal.current = true;
    };
    // Any new click means the next route change is a forward navigation, even
    // if an earlier popstate (e.g. a hash or query-only back step) never
    // changed the pathname and left the flag set.
    const onClick = () => {
      traversal.current = false;
    };
    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    if (traversal.current) {
      traversal.current = false;
      return;
    }
    if (window.location.hash) return;
    // "instant" bypasses the site's CSS `scroll-smooth`, so it jumps rather than glides.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
