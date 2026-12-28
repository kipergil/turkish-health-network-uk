/**
 * Counts key actions (a call, a saved listing, a review sent) in our own Umami. Anonymous: only what
 * was done. Never pass names, search words, anything typed, or anything about someone's health.
 * The page address goes without its query, so search words never leave the browser this way.
 */
type EventData = Record<string, string>;
type Payload = Record<string, unknown>;

declare global {
  interface Window {
    umami?: { track: (build: (defaults: Payload) => Payload) => unknown };
  }
}

/** Sends one event. Waits up to 10 seconds for the script, then gives up. */
export function track(name: string, data?: EventData): void {
  const url = window.location.pathname;
  let tries = 0;
  const send = () => {
    if (window.umami) {
      try {
        window.umami.track((defaults) => ({
          ...defaults,
          url,
          referrer: "",
          name,
          ...(data ? { data } : {}),
        }));
      } catch {
        // Statistics are optional.
      }
    } else if (++tries < 20) {
      window.setTimeout(send, 500);
    }
  };
  send();
}

/** True just after an account was made: the first time the site sees its new member, not on a refresh. */
export function isNewAccount(createdAt: Date | null | undefined): boolean {
  if (!createdAt) return false;
  const [nav] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  return (
    Date.now() - Number(createdAt) < 2 * 60 * 1000 && nav?.type !== "reload"
  );
}
