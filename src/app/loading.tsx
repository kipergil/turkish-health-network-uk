/**
 * Shown the moment a visitor follows a link, until the next page's data has
 * been read from Directus. Next keeps this in place for exactly that wait, so
 * the bar along the top and the spinner appear straight after the click and
 * disappear when the new page arrives. The header and footer stay put.
 */
export default function Loading() {
  return (
    <>
      <div
        role="progressbar"
        aria-label="Loading page"
        aria-busy="true"
        className="bg-primary/15 pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden"
      >
        <div className="nav-progress-bar bg-primary h-full w-1/3" />
      </div>
      <div
        role="status"
        aria-live="polite"
        className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-center justify-center gap-4 px-4 py-16 sm:px-6"
      >
        <span
          aria-hidden="true"
          className="border-primary/20 border-t-primary size-10 animate-spin rounded-full border-4 motion-reduce:animate-none"
        />
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    </>
  );
}
