import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/page-metadata";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = buildMetadata({
  title: "Sign up",
  description:
    "Create an account to save favourites, leave reviews and suggest listings on Turkish Health UK.",
  path: "/sign-up",
  index: false,
});

export default function SignUpPage() {
  return (
    <div className="mx-auto flex max-w-md justify-center px-4 py-16 sm:px-6">
      <SignUp />
    </div>
  );
}
