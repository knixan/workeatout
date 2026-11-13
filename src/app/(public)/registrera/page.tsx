import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { ROUTES } from "@/lib/routes";
import {
  RETURN_TO_PARAM,
  safeReturnTo,
  withReturnTo,
} from "@/lib/rules/return-to";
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
      <SignUpForm returnTo={returnTo} />
    </AuthCard>
  );
}
