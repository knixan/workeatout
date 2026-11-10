import Link from "next/link";

import { AccountSection } from "@/components/account/account-section";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { DeleteAccountDialog } from "@/components/account/delete-account-dialog";
import { ProfileForm } from "@/components/account/profile-form";
import { SignOutEverywhereButton } from "@/components/account/sign-out-everywhere-button";
import { ROUTES } from "@/lib/routes";

type AccountOverviewProps = {
  name: string;
  email: string;
};

/** /konto: uppgifter, lösenord, inloggningar och radering. */
export function AccountOverview({ name, email }: AccountOverviewProps) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <Link
          href={ROUTES.week}
          className="text-sm font-medium text-primary underline underline-offset-4"
        >
          Tillbaka till min vecka
        </Link>
        <h1 className="mt-3 font-heading text-2xl font-semibold tracking-tight">
          Mitt konto
        </h1>
      </div>

      <AccountSection title="Mina uppgifter">
        <ProfileForm name={name} email={email} />
      </AccountSection>

      <AccountSection
        title="Byt lösenord"
        description="Du loggas ut på alla andra enheter när lösenordet är bytt."
      >
        <ChangePasswordForm />
      </AccountSection>

      <AccountSection
        title="Inloggningar"
        description="Har du tappat bort en telefon eller loggat in på en dator som inte är din? Logga ut överallt – även här."
      >
        <SignOutEverywhereButton />
      </AccountSection>

      <AccountSection
        title="Radera konto"
        description="Allt vi har sparat om dig raderas: kontot, veckomenyn och dina val i inköpslistan."
        tone="danger"
      >
        <DeleteAccountDialog />
      </AccountSection>
    </main>
  );
}
