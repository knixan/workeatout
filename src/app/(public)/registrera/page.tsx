import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { SocialSignIn } from "@/components/auth/social-sign-in";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { env } from "@/lib/env";
import { ROUTES } from "@/lib/routes";
import {
  RETURN_TO_PARAM,
  safeReturnTo,
  withReturnTo,
} from "@/lib/rules/return-to";
import { configuredSocialProviders } from "@/lib/rules/social-providers";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Bli medlem – Workeatout",
  description:
    "Bli medlem i Workeatout: välj recept till din veckomeny och få en färdig inköpslista.",
  alternates: { canonical: "/registrera" },
};

export default async function SignUpPage({
  searchParams,
}: PageProps<"/registrera">) {
  // ?till= följer med i bekräftelselänken, så att man efter bekräftelsen
  // kommer tillbaka dit man var (t.ex. receptet).
  const returnTo = safeReturnTo((await searchParams)[RETURN_TO_PARAM]);

  // Redan inloggad – då finns redan ett konto.
  if (await getSession()) {
    redirect(returnTo);
  }

  return (
    <AuthCard
      title="Bli medlem"
      description="Välj recept till din veckomeny och få inköpslistan klar."
      footer={
        <>
          Har du redan ett konto?{" "}
          <Link
            href={withReturnTo(ROUTES.signIn, returnTo)}
            className="font-medium text-primary underline underline-offset-4"
          >
            Logga in
          </Link>
        </>
      }
    >
      <SocialSignIn
        providers={configuredSocialProviders(env)}
        returnTo={returnTo}
      />
      <SignUpForm returnTo={returnTo} />
    </AuthCard>
  );
}
