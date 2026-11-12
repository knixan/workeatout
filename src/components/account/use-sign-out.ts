"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { signOut } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

/**
 * Loggar ut den här enheten och går till inloggningen. Andra enheter är kvar
 * inloggade. Används av knappen på /konto och ikonen i navbaren.
 */
export function useSignOut() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      const result = await signOut();
      notifyResult(result);
      if (result.ok) {
        router.replace(ROUTES.signIn);
      }
    });
  }

  return { pending, signOut: handleSignOut };
}
