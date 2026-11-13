import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { PASSWORD_RESET_LINK_HOURS } from "@/lib/rules/email-content";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Glömt lösenord – Workeatout",
  // Ett steg i ett flöde, inget att hitta via sökmotorer.
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Glömt lösenordet?"
      description={`Skriv din e-postadress, så skickar vi en länk där du kan välja ett nytt lösenord. Länken gäller i ${PASSWORD_RESET_LINK_HOURS} timme.`}
      footer={
        <>
          Kom du på det?{" "}
          <Link
            href={ROUTES.signIn}
            className="font-medium text-primary underline underline-offset-4"
          >
            Logga in
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
