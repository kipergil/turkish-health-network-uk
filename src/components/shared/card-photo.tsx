"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The small photo on a directory card. Rendered as a real `<img>` on the
 * server (resized and lazy-loaded through next/image, with a description),
 * so the picture is part of the page search engines read and costs a few
 * kilobytes instead of the full-size original.
 *
 * Some source sites refuse the image optimiser's server-side request while
 * still serving the picture to a browser, so a failed optimised load is
 * retried once straight from the source before giving up and showing
 * `fallback` (initials or an icon).
 */
export function CardPhoto({
  src,
  alt,
  fallback,
  variant = "portrait",
  className,
}: {
  src?: string;
  alt: string;
  fallback: ReactNode;
  variant?: "portrait" | "logo";
  className?: string;
}) {
  const [stage, setStage] = useState<"optimised" | "direct" | "failed">(
    "optimised",
  );
  const fit = variant === "logo" ? "object-contain p-1" : "object-cover";
  const shape = variant === "logo" ? "rounded-xl" : "rounded-full";

  return (
    <span
      className={cn(
        "bg-muted text-foreground relative flex size-14 shrink-0 items-center justify-center overflow-hidden text-base font-medium sm:size-16",
        shape,
        className,
      )}
    >
      {!src || stage === "failed" ? (
        fallback
      ) : stage === "optimised" ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="64px"
          className={fit}
          onError={() => setStage("direct")}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- deliberate second attempt that bypasses the optimiser, see the component comment
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={cn("absolute inset-0 size-full", fit)}
          onError={() => setStage("failed")}
        />
      )}
    </span>
  );
}
