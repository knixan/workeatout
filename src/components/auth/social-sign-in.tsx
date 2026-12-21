"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { ProviderIcon } from "@/components/auth/provider-icons";
import { Button } from "@/components/ui/button";
import { signInWithProvider } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";
import {
  SOCIAL_PROVIDER_LABELS,
  type SocialProvider,
} from "@/lib/schemas/social-providers";

type SocialSignInButtonsProps = {
  /** Tjänsterna som har nycklar (configuredSocialProviders på servern). */
  providers: SocialProvider[];
  /** Dit man kommer efter inloggningen, redan kontrollerad (safeReturnTo). */
  returnTo: string;
  /** Knappens text, t.ex. "Fortsätt med" eller "Logga in igen med". */
  verb?: string;
};

/** En knapp per tjänst, staplade över hela bredden. Skickar till Google/Facebook. */
export function SocialSignInButtons({
  providers,
  returnTo,
  verb = "Fortsätt med",
}: SocialSignInButtonsProps) {
  const [pending, startTransition] = useTransition();
  const [active, setActive] = useState<SocialProvider | null>(null);

  function handleClick(provider: SocialProvider) {
    setActive(provider);
    startTransition(async () => {
      // Lyckas det skickar servern vidare till tjänsten (redirect), och
      // resultatet kommer aldrig hit. Bara fel (t.ex. för många försök) gör det.
      const result = await signInWithProvider({ provider }, returnTo);
      notifyResult(result);
      setActive(null);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {providers.map((provider) => (
        <Button
          key={provider}
          type="button"
          variant="outline"
          disabled={pending}
          aria-busy={(pending && active === provider) || undefined}
          onClick={() => handleClick(provider)}
          className="h-11 w-full gap-3 text-sm font-semibold"
        >
          <ProviderIcon provider={provider} className="size-5" />
          {pending && active === provider
            ? `Öppnar ${SOCIAL_PROVIDER_LABELS[provider]} …`
            : `${verb} ${SOCIAL_PROVIDER_LABELS[provider]}`}
        </Button>
      ))}
    </div>
  );
}

type SocialSignInProps = {
  providers: SocialProvider[];
  returnTo: string;
};

/**
 * Överst på Logga in och Bli medlem (som shadcndesigns sign-in-2): knapparna,
 * villkoren och "eller" ovanför e-post och lösenord. Utan tjänster med
 * nycklar visas ingenting.
 */
export function SocialSignIn({ providers, returnTo }: SocialSignInProps) {
  if (providers.length === 0) {
    return null;
  }

  const names = providers.map((p) => SOCIAL_PROVIDER_LABELS[p]).join(" eller ");

  return (
    <div className="mb-6 flex flex-col gap-4">
      <SocialSignInButtons providers={providers} returnTo={returnTo} />
      {/* Ersätter rutan för villkoren: den som fortsätter med en tjänst kryssar inte i den. */}
      <p className="text-center text-sm leading-snug text-muted-foreground">
        Fortsätter du med {names} godkänner du{" "}
        <Link
          href={ROUTES.terms}
          target="_blank"
          className="font-medium text-primary underline underline-offset-4"
        >
          villkoren
        </Link>{" "}
        och{" "}
        <Link
          href={ROUTES.privacy}
          target="_blank"
          className="font-medium text-primary underline underline-offset-4"
        >
          integritetspolicyn
        </Link>
        .
      </p>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">eller</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
