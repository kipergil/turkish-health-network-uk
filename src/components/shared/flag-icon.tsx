import { useId } from "react";
import { cn } from "@/lib/utils";

export type FlagCode = "en" | "tr";

export function hasFlagIcon(code: string): code is FlagCode {
  return code === "en" || code === "tr";
}

/**
 * Flags drawn as SVG rather than emoji: Windows has no flag emoji and shows
 * the two letters of the country code instead ("GB", "TR"), which reads as a
 * rendering bug. Decorative: always paired with the language name.
 */
export function FlagIcon({
  code,
  className,
}: {
  code: FlagCode;
  className?: string;
}) {
  const id = useId();
  const classes = cn(
    "ring-foreground/15 inline-block h-3.5 w-5 shrink-0 rounded-[2px] ring-1",
    className,
  );

  if (code === "tr") {
    return (
      <svg
        viewBox="0 0 30 20"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className={classes}
      >
        <rect width="30" height="20" fill="#E30A17" />
        <circle cx="10.625" cy="10" r="5" fill="#fff" />
        <circle cx="11.875" cy="10" r="4" fill="#E30A17" />
        <polygon
          fill="#fff"
          points="12.083,10 13.81,9.439 13.81,7.622 14.878,9.092 16.606,8.531 15.538,10 16.606,11.469 14.878,10.908 13.81,12.378 13.81,10.561"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 60 30"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={classes}
    >
      <clipPath id={`${id}-frame`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`${id}-saltire`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${id}-frame)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path
          d="M0,0 L60,30 M60,0 L0,30"
          clipPath={`url(#${id}-saltire)`}
          stroke="#C8102E"
          strokeWidth="4"
        />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}
