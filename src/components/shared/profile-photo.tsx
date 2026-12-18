"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * A large profile photo with a real next/image optimisation path (resizing,
 * format conversion, lazy loading), unlike the small Avatar/AvatarImage
 * thumbnails used on list cards. next/image doesn't fall back on a broken
 * source by itself, so this replicates that (hide the photo, show initials).
 *
 * Size: always a fixed square — 112px (size-28) on mobile, `sizePx` from the
 * `sm` breakpoint up — and it can never shrink or squash inside a flex row
 * (`shrink-0`, explicit width + height, `aspect-square`).
 *
 * Shape: `portrait` crops to fill a rounded frame (`object-cover`) for people;
 * `logo` fits the whole image on a padded neutral frame (`object-contain`) so
 * logos and wide images are neither cropped nor stretched.
 *
 * Clicking opens the untouched, uncropped source image in a modal.
 */
export function ProfilePhoto({
  src,
  alt,
  initials,
  sizePx = 144,
  variant = "portrait",
  className,
}: {
  src?: string;
  alt: string;
  initials: string;
  /** Rendered edge length from the `sm` breakpoint up (mobile is 112px). */
  sizePx?: number;
  variant?: "portrait" | "logo";
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  const [open, setOpen] = useState(false);

  const frame = cn(
    "relative aspect-square size-28 shrink-0 overflow-hidden rounded-2xl sm:size-(--profile-photo-size)",
    className,
  );
  const frameStyle = {
    "--profile-photo-size": `${sizePx}px`,
  } as CSSProperties;

  if (!src || errored) {
    return (
      <div
        className={cn(
          frame,
          "bg-muted text-foreground flex items-center justify-center text-3xl font-medium sm:text-4xl",
        )}
        style={frameStyle}
      >
        {initials}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          frame,
          "bg-muted focus-visible:ring-ring/50 block cursor-zoom-in border focus-visible:ring-3 focus-visible:outline-none",
        )}
        style={frameStyle}
        aria-label={`View full-size photo${alt ? ` — ${alt}` : ""}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={`(min-width: 640px) ${sizePx}px, 112px`}
          className={variant === "logo" ? "object-contain p-3" : "object-cover"}
          onError={() => setErrored(true)}
        />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-w-[calc(100%-2rem)] justify-center p-2 sm:max-w-2xl">
          <DialogTitle className="sr-only">{alt || "Photo"}</DialogTitle>
          {/* eslint-disable-next-line @next/next/no-img-element -- one-off full-size view of the source image; not worth routing through the image pipeline */}
          <img
            src={src}
            alt={alt}
            className="max-h-[80vh] max-w-full rounded-lg object-contain"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
