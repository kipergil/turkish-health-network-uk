import type { ShareData } from "@/components/shared/share-button";
import type { Address, ContactInfo } from "@/lib/schemas/common";

export function formatAddress(address: Address): string {
  return [address.line1, address.line2, address.city, address.postcode]
    .filter(Boolean)
    .join(", ");
}

/**
 * Assembles the share payload for a listing: key facts plus whatever contact
 * details exist (the listing's own, falling back to its organization's).
 */
export function buildShareData({
  title,
  subtitleParts,
  placeName,
  address,
  contact,
  fallbackContact,
  path,
  siteUrl,
  imageUrl,
}: {
  title: string;
  subtitleParts: Array<string | undefined>;
  placeName?: string;
  address?: Address;
  contact?: ContactInfo;
  fallbackContact?: ContactInfo;
  path: string;
  siteUrl: string;
  imageUrl?: string;
}): ShareData {
  const phone = contact?.phone ?? fallbackContact?.phone;
  const email = contact?.email ?? fallbackContact?.email;
  const website = contact?.website ?? fallbackContact?.website;

  const lines = [
    placeName ? `🏥 ${placeName}` : undefined,
    address ? `📍 ${formatAddress(address)}` : undefined,
    phone ? `📞 ${phone}` : undefined,
    email ? `✉️ ${email}` : undefined,
    website ? `🌐 ${website}` : undefined,
  ].filter((line): line is string => Boolean(line));

  return {
    title,
    subtitle: subtitleParts.filter(Boolean).join(" · ") || undefined,
    lines,
    url: `${siteUrl.replace(/\/$/, "")}${path}`,
    imageUrl,
  };
}
