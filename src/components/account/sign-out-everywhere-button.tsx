"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signOutEverywhere } from "@/lib/actions/account";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

/** Loggar ut alla enheter – även den här. T.ex. efter en borttappad telefon. */
export function SignOutEverywhereButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await signOutEverywhere();
      notifyResult(result);
      if (result.ok) {
        router.replace(ROUTES.signIn);
      }
    });
  }

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending || undefined}
      className="h-11 w-full text-sm font-semibold"
    >
      {pending ? "Loggar ut …" : "Logga ut på alla enheter"}
    </Button>
  );
}
