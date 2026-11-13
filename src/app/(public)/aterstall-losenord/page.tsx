import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Välj nytt lösenord – Workeatout",
  // Ett steg i ett flöde, inget att hitta via sökmotorer.
  robots: { index: false, follow: false },
  // Länkens token står i adressen – skicka den aldrig vidare i Referer.
  referrer: "no-referrer",
};

// Hit leder länken i mejlet, via better-auths /api/auth/reset-password/<token>.
// Giltig länk: ?token=…, annars ?error=INVALID_TOKEN. Att token verkligen
// fungerar kontrollerar better-auth först när formuläret skickas.
export default async function ResetPasswordPage({
  searchParams,
}: PageProps<"/aterstall-losenord">) {
  const { token, error } = await searchParams;

  if (error || typeof token !== "string" || token === "") {
    return (
      <AuthCard
        title="Länken fungerar inte"
        description="Den har gått ut, redan använts eller blivit avklippt. Be om en ny länk."
      >
        <Link
          href={ROUTES.forgotPassword}
          className="flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          Be om en ny länk
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Välj nytt lösenord"
      description="När du har sparat loggas alla dina inloggningar ut, och du loggar in med det nya lösenordet."
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
