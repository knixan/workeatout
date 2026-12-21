import { z } from "zod";

// Inloggning med Google och Facebook (#89). Samma lista i formuläret, i
// actionen och i better-auths konfiguration. Apple kommer senare.

export const SOCIAL_PROVIDERS = ["google", "facebook"] as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const SOCIAL_PROVIDER_LABELS: Record<SocialProvider, string> = {
  google: "Google",
  facebook: "Facebook",
};

/** Knappen "Fortsätt med …": vilken tjänst. Allt annat från klienten avvisas. */
export const socialSignInSchema = z.object({
  provider: z.enum(SOCIAL_PROVIDERS, { error: "Okänd inloggningstjänst" }),
});

export type SocialSignInInput = z.infer<typeof socialSignInSchema>;
