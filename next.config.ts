import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Owners upload a photo with their listing. It is shrunk in the
      // browser first (src/components/ownership/image-upload-field.tsx);
      // this leaves room for one that could not be, within the 4.5 MB a
      // Vercel function accepts.
      bodySizeLimit: "4mb",
    },
  },
  images: {
    // Provider/organization photos are admin-entered URLs pointing at
    // whatever site the entity's own photo lives on (their practice
    // website, a directory listing, etc.) — not a fixed set of domains we
    // control, so this can't be a short allowlist. The fields are set by
    // admins in the Directus Data Studio and by owners whose claim to a
    // listing an admin has approved (src/lib/owner-edit.ts, https only) —
    // never by an anonymous or unvetted visitor.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
