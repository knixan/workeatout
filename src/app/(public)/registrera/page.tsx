import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { ROUTES } from "@/lib/routes";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Bli medlem – Workeatout",
};

export default async function SignUpPage() {
  // Redan inloggad – då finns redan ett konto.
  if (await getSession()) {
    redirect(ROUTES.week);
  }

  return (
    <AuthCard
      title="Bli medlem"
      description="Välj recept till din veckomeny och få inköpslistan klar."
      footer={
        <>
          Har du redan ett konto?{" "}
          <Link
            href={ROUTES.signIn}
            className="font-medium text-primary underline underline-offset-4"
          >
            Logga in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthCard>
  );
}
