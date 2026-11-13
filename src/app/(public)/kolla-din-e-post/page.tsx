import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";
import { VERIFICATION_LINK_HOURS } from "@/lib/rules/email-content";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Kolla din e-post – Workeatout",
  // Ett steg i ett flöde, inget att hitta via sökmotorer.
  robots: { index: false, follow: false },
};

// Samma sida oavsett om kontot skapades eller redan fanns – den säger inget
// om vilka adresser som har ett konto.
export default function CheckEmailPage() {
  return (
    <AuthCard
      title="Kolla din e-post"
      description={`Vi har skickat en länk till din e-postadress. Klicka på den för att bekräfta adressen – länken gäller i ${VERIFICATION_LINK_HOURS} timme.`}
      footer={
        <>
          Redan bekräftad?{" "}
          <Link
            href={ROUTES.signIn}
            className="font-medium text-primary underline underline-offset-4"
          >
            Logga in
          </Link>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted-foreground">
        Fick du inget mejl? Kolla skräpposten, eller skicka en ny länk:
      </p>
      <ResendVerificationForm />
    </AuthCard>
  );
}
