import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { verificationLinkError } from "@/lib/rules/auth-errors";
import { ROUTES } from "@/lib/routes";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Bekräfta e-post – Workeatout",
};

// Hit leder länken i bekräftelsemejlet, via better-auths /api/auth/verify-email.
// Fungerade länken är man inloggad (autoSignInAfterVerification) och skickas
// vidare. Annars har better-auth lagt till ?error=… i adressen.
export default async function VerifyEmailPage({
  searchParams,
}: PageProps<"/bekrafta-e-post">) {
  const { error } = await searchParams;
  const linkError = verificationLinkError(
    typeof error === "string" ? error : undefined,
  );

  if (!linkError && (await getSession())) {
    redirect(ROUTES.week);
  }

  if (linkError) {
    return (
      <AuthCard
        title={linkError.title}
        description={linkError.description}
        footer={
          <Link
            href={ROUTES.signIn}
            className="font-medium text-primary underline underline-offset-4"
          >
            Till inloggningen
          </Link>
        }
      >
        <ResendVerificationForm />
      </AuthCard>
    );
  }

  // Ingen session och inget fel: adressen var redan bekräftad.
  return (
    <AuthCard
      title="E-posten är bekräftad"
      description="Du kan nu logga in med din e-post och ditt lösenord."
    >
      <Link
        href={ROUTES.signIn}
        className="flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
      >
        Logga in
      </Link>
    </AuthCard>
  );
}
