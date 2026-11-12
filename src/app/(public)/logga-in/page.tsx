import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { SignInForm } from "@/components/auth/sign-in-form";
import { ROUTES } from "@/lib/routes";
import {
  RETURN_TO_PARAM,
  safeReturnTo,
  withReturnTo,
} from "@/lib/rules/return-to";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Logga in – Workeatout",
};

export default async function SignInPage({
  searchParams,
}: PageProps<"/logga-in">) {
  // ?till= kommer från URL:en – kontrolleras här på servern, innan den används.
  const returnTo = safeReturnTo((await searchParams)[RETURN_TO_PARAM]);

  // Redan inloggad – ingen anledning att logga in igen.
  if (await getSession()) {
    redirect(returnTo);
  }

  return (
    <AuthCard
      title="Logga in"
      description="Välkommen tillbaka! Logga in för att se din vecka."
      footer={
        <>
          Inte medlem än?{" "}
          <Link
            href={withReturnTo(ROUTES.signUp, returnTo)}
            className="font-medium text-primary underline underline-offset-4"
          >
            Bli medlem
          </Link>
        </>
      }
    >
      <SignInForm returnTo={returnTo} />
    </AuthCard>
  );
}
