import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/page-metadata";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = buildMetadata({
  title: "Sign in",
  description:
    "Sign in to save favourites, leave reviews and suggest listings on Turkish Health UK.",
  path: "/sign-in",
  index: false,
});

export default function SignInPage() {
  return (
    <div className="mx-auto flex max-w-md justify-center px-4 py-16 sm:px-6">
      <SignIn />
    </div>
  );
}
