"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, Mail, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DEFAULT_LANGUAGE, type LanguageCode } from "@/lib/i18n/languages";
import { t } from "@/lib/i18n/messages";
import { track } from "@/lib/track";

/** Everything the share sheet needs, assembled on the server per listing. */
export interface ShareData {
  title: string;
  /** Category / speciality line under the title. */
  subtitle?: string;
  /** Plain "label: value" or icon-prefixed lines (address, phone, ...). */
  lines: string[];
  /** Absolute URL of the listing. */
  url: string;
  imageUrl?: string;
}

function buildMessage(data: ShareData, language: LanguageCode, bold: boolean) {
  const title = bold ? `*${data.title}*` : data.title;
  return [
    title,
    data.subtitle,
    "",
    ...data.lines,
    "",
    `🔗 ${data.url}`,
    "",
    t("share_footer", language),
  ]
    .filter((line) => line !== undefined)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** Next's image optimiser is same-origin, so the bytes can be fetched for sharing. */
function proxiedImage(src: string) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`;
}

/**
 * Opens a share sheet with a preview of the listing card (photo, key facts,
 * contact details and link) and one-tap WhatsApp / email / copy actions. Where
 * the browser supports it, "Share with image" hands the photo and text to the
 * native share sheet; WhatsApp and mailto links can't carry attachments, so
 * they get the text and link only.
 */
export function ShareButton({
  data,
  language = DEFAULT_LANGUAGE,
}: {
  data: ShareData;
  language?: LanguageCode;
}) {
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const plain = buildMessage(data, language, false);
  const whatsapp = buildMessage(data, language, true);
  const showImage = Boolean(data.imageUrl) && !imageFailed;

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      track("share", { method: "copy" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied — no further fallback.
    }
  }

  async function nativeShare() {
    track("share", { method: "share_sheet" });
    const payload: ShareData & { text: string } = { ...data, text: plain };
    try {
      let files: File[] | undefined;
      if (data.imageUrl) {
        try {
          const res = await fetch(proxiedImage(data.imageUrl));
          if (res.ok) {
            const blob = await res.blob();
            files = [
              new File([blob], "listing.jpg", {
                type: blob.type || "image/jpeg",
              }),
            ];
          }
        } catch {
          // Image unreachable — share the text without it.
        }
      }
      const withFiles = files && navigator.canShare?.({ files });
      await navigator.share({
        title: payload.title,
        text: plain,
        ...(withFiles ? { files } : { url: data.url }),
      });
    } catch {
      // Cancelled — nothing to recover from.
    }
  }

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-9"
          aria-label={t("share_profile", language)}
        >
          <Share2 className="size-4" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] gap-4 overflow-y-auto sm:max-w-md">
        <DialogTitle>{t("share_dialog_title", language)}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("share_dialog_description", language)}
        </DialogDescription>

        <div className="bg-muted/30 overflow-hidden rounded-lg border">
          {showImage ? (
            <div className="bg-muted relative h-40 w-full">
              <Image
                src={data.imageUrl!}
                alt=""
                fill
                sizes="448px"
                className="object-cover"
                onError={() => setImageFailed(true)}
              />
            </div>
          ) : null}
          <div className="space-y-1.5 p-4 text-sm">
            <p className="text-base font-semibold">{data.title}</p>
            {data.subtitle ? (
              <p className="text-muted-foreground">{data.subtitle}</p>
            ) : null}
            {data.lines.length > 0 ? (
              <ul className="space-y-1 pt-1">
                {data.lines.map((line) => (
                  <li key={line} className="break-words">
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="text-muted-foreground pt-1 break-all">{data.url}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button asChild className="h-11 sm:h-10">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsapp)}`}
              onClick={() => track("share", { method: "whatsapp" })}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" className="h-11 sm:h-10">
            <a
              href={`mailto:?subject=${encodeURIComponent(data.title)}&body=${encodeURIComponent(plain)}`}
              onClick={() => track("share", { method: "email" })}
            >
              <Mail className="size-4" aria-hidden="true" />
              {t("share_email", language)}
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 sm:h-10"
            onClick={copyDetails}
          >
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? t("link_copied", language) : t("share_copy", language)}
          </Button>
          {canNativeShare ? (
            <Button
              type="button"
              variant="outline"
              className="h-11 sm:h-10"
              onClick={nativeShare}
            >
              <Share2 className="size-4" aria-hidden="true" />
              {t("share_with_image", language)}
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
