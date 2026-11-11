"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

/** Loggar ut den här enheten. Andra enheter är kvar inloggade. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await signOut();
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
      className="h-11 shrink-0 gap-2 px-4 text-sm font-semibold"
    >
      <LogOut aria-hidden />
      {pending ? "Loggar ut …" : "Logga ut"}
    </Button>
  );
}
