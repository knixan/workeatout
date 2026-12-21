import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { SignInForm } from "@/components/auth/sign-in-form";
import { env } from "@/lib/env";
import { ROUTES } from "@/lib/routes";
import {
  RETURN_TO_PARAM,
  safeReturnTo,
  withReturnTo,
} from "@/lib/rules/return-to";
import { socialSignInErrorMessage } from "@/lib/rules/auth-errors";
import { configuredSocialProviders } from "@/lib/rules/social-providers";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Logga in – Workeatout",
};

export default async function SignInPage({
  searchParams,
}: PageProps<"/logga-in">) {
  // ?till= kommer från URL:en – kontrolleras här på servern, innan den används.
  const params = await searchParams;
  const returnTo = safeReturnTo(params[RETURN_TO_PARAM]);
  // ?error= sätts av better-auth när inloggningen med Google eller Facebook
  // misslyckades. Koden visas aldrig själv, bara vår text för den.
  const error = typeof params.error === "string" ? params.error : undefined;
  const socialError = socialSignInErrorMessage(error);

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
      {socialError && (
        <p
          role="alert"
          className="mb-6 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {socialError}
        </p>
      )}
      <SocialSignIn
        providers={configuredSocialProviders(env)}
        returnTo={returnTo}
      />
      <SignInForm returnTo={returnTo} />
    </AuthCard>
  );
}
