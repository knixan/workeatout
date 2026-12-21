import { Smartphone } from "lucide-react";
import Link from "next/link";

import { AccountSection } from "@/components/account/account-section";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import {
  DeleteAccountDialog,
  type DeleteConfirmation,
} from "@/components/account/delete-account-dialog";
import { DownloadDataLink } from "@/components/account/download-data-link";
import { FoodDiarySettings } from "@/components/account/food-diary-settings";
import { GeminiKeySettings } from "@/components/account/gemini-key-settings";
import { PortionLevelForm } from "@/components/account/portion-level-form";
import { ProfileForm } from "@/components/account/profile-form";
import { SignOutButton } from "@/components/account/sign-out-button";
import { SignOutEverywhereButton } from "@/components/account/sign-out-everywhere-button";
import { UnderweightNotice } from "@/components/account/underweight-notice";
import { HideInInstalledApp } from "@/components/pwa/hide-in-installed-app";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";
import type { PortionLevel } from "@/lib/schemas/portion";
import {
  SOCIAL_PROVIDER_LABELS,
  type SocialProvider,
} from "@/lib/schemas/social-providers";
import type { GeminiKeyStatus } from "@/lib/services/gemini-credentials";
import { cn } from "@/lib/utils";

type AccountOverviewProps = {
  name: string;
  email: string;
  portionLevel: PortionLevel;
  /** När matdagbokens samtycke gavs, eller null (inte startad). */
  diaryConsentedAt: Date | null;
  /** Den egna Gemini-nyckeln: bara de fyra sista tecknen och datum. */
  geminiKey: GeminiKeyStatus;
  /** När samtycket till foto gavs, eller null. */
  photoConsentedAt: Date | null;
  /** Har kontot ett lösenord? Annars loggar man in med Google/Facebook. */
  hasPassword: boolean;
  /** Google och Facebook som kontot är kopplat till. */
  providers: SocialProvider[];
  /** Hur raderingen bekräftas (lösenord eller ny inloggning). */
  deleteConfirmation: DeleteConfirmation;
};

/** /konto: logga ut, uppgifter, portioner, matdagbok, lösenord, inloggningar och radering. */
export function AccountOverview({
  name,
  email,
  portionLevel,
  diaryConsentedAt,
  geminiKey,
  photoConsentedAt,
  hasPassword,
  providers,
  deleteConfirmation,
}: AccountOverviewProps) {
  const providerNames = providers
    .map((p) => SOCIAL_PROVIDER_LABELS[p])
    .join(" och ");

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
        <div className="flex flex-col gap-5">
          <UnderweightNotice />
          <PortionLevelForm portionLevel={portionLevel} />
        </div>
      </AccountSection>

      <AccountSection
        title="Matdagbok"
        description="Det du loggar är hälsouppgifter som bara du ser. Stänger du av matdagboken tar du tillbaka ditt samtycke, och allt du har loggat raderas."
      >
        <FoodDiarySettings consentedAt={diaryConsentedAt} />
      </AccountSection>

      <AccountSection
        title="Foto med AI"
        description="Fota maten i matdagboken och få en grov uppskattning av kcal. Det kräver din egen nyckel till Googles Gemini API."
      >
        <GeminiKeySettings
          lastFour={geminiKey.lastFour}
          validatedAt={geminiKey.validatedAt}
          photoConsentedAt={photoConsentedAt}
        />
      </AccountSection>

      {/* Inte i appen: där har man den redan (#87). */}
      <HideInInstalledApp>
        <AccountSection
          title="Appen"
          description="Ha Workeatout i telefonen som en app, med egen ikon och utan webbläsarens adressfält."
        >
          <Link
            href={ROUTES.app}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 w-full text-sm font-semibold",
            )}
          >
            <Smartphone aria-hidden />
            Ladda ner appen
          </Link>
        </AccountSection>
      </HideInInstalledApp>

      {hasPassword ? (
        <AccountSection
          title="Byt lösenord"
          description="Du loggas ut på alla andra enheter när lösenordet är bytt."
        >
          <ChangePasswordForm />
        </AccountSection>
      ) : (
        <AccountSection
          title="Lösenord"
          description={`Du loggar in med ${providerNames} och har inget lösenord här. Vill du kunna logga in med e-post också: logga ut och välj "Glömt lösenordet?" på inloggningen.`}
        />
      )}

      <AccountSection
        title="Inloggningar"
        description="Har du tappat bort en telefon eller loggat in på en dator som inte är din? Logga ut överallt – även här."
      >
        <SignOutEverywhereButton />
      </AccountSection>

      <AccountSection
        title="Ladda ner mina uppgifter"
        description="En fil med allt vi har sparat om dig: kontot, inloggningarna, veckomenyn, portionsstorleken, dina val i inköpslistan, matdagboken och att du har en Gemini-nyckel (aldrig själva nyckeln)."
      >
        <DownloadDataLink />
      </AccountSection>

      <AccountSection
        title="Radera konto"
        description="Allt vi har sparat om dig raderas: kontot, veckomenyn, portionsstorleken, dina val i inköpslistan, matdagboken och din Gemini-nyckel."
        tone="danger"
      >
        <DeleteAccountDialog confirmation={deleteConfirmation} />
      </AccountSection>
    </main>
  );
}
