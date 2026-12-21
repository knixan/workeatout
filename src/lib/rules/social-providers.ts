// Vilka inloggningstjänster (Google, Facebook) som är påslagna, och hur
// better-auth ska använda dem. En tjänst är påslagen när både id och hemlighet
// finns i miljövariablerna, annars visas ingen knapp och callbacken svarar
// inte. Ren funktion: miljövariablerna skickas in, så att den går att testa.
import type { BetterAuthOptions } from "better-auth";

import {
  SOCIAL_PROVIDERS,
  type SocialProvider,
} from "@/lib/schemas/social-providers";

export type SocialProviderEnv = {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  FACEBOOK_CLIENT_ID?: string;
  FACEBOOK_CLIENT_SECRET?: string;
};

type Credentials = { clientId: string; clientSecret: string };

function credentials(
  env: SocialProviderEnv,
  provider: SocialProvider,
): Credentials | null {
  const clientId =
    provider === "google" ? env.GOOGLE_CLIENT_ID : env.FACEBOOK_CLIENT_ID;
  const clientSecret =
    provider === "google"
      ? env.GOOGLE_CLIENT_SECRET
      : env.FACEBOOK_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/** Tjänsterna som har nycklar, i knapparnas ordning. */
export function configuredSocialProviders(
  env: SocialProviderEnv,
): SocialProvider[] {
  return SOCIAL_PROVIDERS.filter((p) => credentials(env, p) !== null);
}

/**
 * Profilbilden sparas inte, appen visar den aldrig (dataminimering). Namn och
 * e-post behövs för kontot; e-postens bekräftelse kommer från tjänsten.
 */
const withoutImage = () => ({ image: undefined });

/** better-auths `socialProviders`, bara med de tjänster som har nycklar. */
export function socialProviderOptions(
  env: SocialProviderEnv,
): NonNullable<BetterAuthOptions["socialProviders"]> {
  const google = credentials(env, "google");
  const facebook = credentials(env, "facebook");
  return {
    ...(google && {
      google: {
        ...google,
        // Den som har flera Google-konton i telefonen får välja.
        prompt: "select_account",
        mapProfileToUser: withoutImage,
      },
    }),
    ...(facebook && {
      facebook: {
        ...facebook,
        // Facebook säger inte om e-posten är bekräftad. Ett nytt konto får
        // därför samma bekräftelsemejl som vid registrering med e-post, och
        // man loggas in först när adressen är bekräftad.
        requireEmailVerification: true,
        mapProfileToUser: withoutImage,
      },
    }),
  };
}

export type SignInMethods = {
  /** Kontot har e-post och lösenord (raden "credential" i `account`). */
  hasPassword: boolean;
  /** Google och Facebook som kontot kan logga in med, i knapparnas ordning. */
  providers: SocialProvider[];
};

/** Kontots inloggningssätt från dess rader i `account` (bara providerId). */
export function signInMethods(
  accounts: { providerId: string }[],
): SignInMethods {
  const ids = new Set(accounts.map((a) => a.providerId));
  return {
    hasPassword: ids.has("credential"),
    providers: SOCIAL_PROVIDERS.filter((p) => ids.has(p)),
  };
}
