"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Longest side, in pixels, of the picture that is actually sent. */
const MAX_DIMENSION = 1200;
const MAX_BYTES = 4 * 1024 * 1024;

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Shrinks a picture in the browser before it is uploaded. A phone photo is
 * several megabytes — more than a form may send here — but a listing never
 * shows it larger than a few hundred pixels. PNGs stay PNG so a logo keeps
 * its transparent background; everything else becomes JPEG.
 */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob =
    file.type === "image/png" ? await toBlob(canvas, "image/png") : null;
  if (!blob || blob.size > MAX_BYTES) {
    blob = await toBlob(canvas, "image/jpeg", 0.85);
  }
  if (!blob) throw new Error("Could not encode");
  const extension = blob.type === "image/png" ? "png" : "jpg";
  return new File([blob], `photo.${extension}`, { type: blob.type });
}

/**
 * Photo or logo picker for the owner's form. Posts `photoFile` (the shrunk
 * picture) or, when the owner ticks it, `removePhoto`.
 */
export function ImageUploadField({
  label,
  currentUrl,
  shape,
}: {
  label: string;
  currentUrl?: string;
  shape: "portrait" | "logo";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const onPick = async (file: File | undefined) => {
    const input = inputRef.current;
    if (!file || !input) return;
    setError(null);
    try {
      const shrunk = await shrink(file);
      // Swap the chosen file for the shrunk one, so the form sends that.
      const transfer = new DataTransfer();
      transfer.items.add(shrunk);
      input.files = transfer.files;
      setPreview(URL.createObjectURL(shrunk));
      setRemoving(false);
    } catch {
      input.value = "";
      setPreview(null);
      setError("That file couldn't be read. Choose a JPEG, PNG or WebP image.");
    }
  };

  const shown = preview ?? (removing ? null : (currentUrl ?? null));

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium" id="owner-image-label">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <span
          className={cn(
            "bg-muted text-muted-foreground flex size-20 shrink-0 items-center justify-center overflow-hidden text-xs",
            shape === "portrait" ? "rounded-full" : "rounded-xl",
          )}
        >
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element -- a local preview or an arbitrary source address; nothing for the optimiser to do
            <img
              src={shown}
              alt=""
              className={cn(
                "size-full",
                shape === "portrait" ? "object-cover" : "object-contain p-1",
              )}
            />
          ) : (
            "None"
          )}
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            name="photoFile"
            accept="image/jpeg,image/png,image/webp"
            aria-labelledby="owner-image-label"
            aria-describedby="owner-image-hint"
            onChange={(event) => onPick(event.target.files?.[0])}
            className="file:border-input file:bg-background hover:file:bg-accent text-muted-foreground max-w-full text-sm file:mr-3 file:h-10 file:cursor-pointer file:rounded-lg file:border file:px-3 file:text-sm file:font-medium"
          />
          {currentUrl && !preview ? (
            <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="removePhoto"
                checked={removing}
                onChange={(event) => setRemoving(event.target.checked)}
                className="accent-primary size-4"
              />
              Remove the current one
            </label>
          ) : null}
        </div>
      </div>
      <p id="owner-image-hint" className="text-muted-foreground text-sm">
        JPEG, PNG or WebP. It is resized before upload, so a photo straight from
        your phone is fine.
      </p>
      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
