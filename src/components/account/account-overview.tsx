import { AccountSection } from "@/components/account/account-section";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { DeleteAccountDialog } from "@/components/account/delete-account-dialog";
import { DownloadDataLink } from "@/components/account/download-data-link";
import { PortionLevelForm } from "@/components/account/portion-level-form";
import { ProfileForm } from "@/components/account/profile-form";
import { SignOutButton } from "@/components/account/sign-out-button";
import { SignOutEverywhereButton } from "@/components/account/sign-out-everywhere-button";
import type { PortionLevel } from "@/lib/schemas/portion";

type AccountOverviewProps = {
  name: string;
  email: string;
  portionLevel: PortionLevel;
};

/** /konto: logga ut, uppgifter, portioner, lösenord, inloggningar och radering. */
export function AccountOverview({
  name,
  email,
  portionLevel,
}: AccountOverviewProps) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-4 py-8">
      {/* Logga ut överst, där man letar – menyn har ingen egen knapp. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Mitt konto
        </h1>
        <SignOutButton />
      </div>

      <AccountSection title="Mina uppgifter">
        <ProfileForm name={name} email={email} />
      </AccountSection>

      <AccountSection
        title="Portionsstorlek"
        description="Recepten är gjorda för ca 1 650 kcal om dagen. Väljer du större portioner blir det mer kolhydrater och lite mer protein i recepten, veckan och inköpslistan. Kcal-värdena är ungefärliga, och vi sparar bara storleken, inte kön, vikt eller mål."
      >
        <PortionLevelForm portionLevel={portionLevel} />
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
        title="Ladda ner mina uppgifter"
        description="En fil med allt vi har sparat om dig: kontot, inloggningarna, veckomenyn, portionsstorleken och dina val i inköpslistan."
      >
        <DownloadDataLink />
      </AccountSection>

      <AccountSection
        title="Radera konto"
        description="Allt vi har sparat om dig raderas: kontot, veckomenyn, portionsstorleken och dina val i inköpslistan."
        tone="danger"
      >
        <DeleteAccountDialog />
      </AccountSection>
    </main>
  );
}
