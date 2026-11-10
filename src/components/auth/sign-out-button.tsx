"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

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
      className="h-11 px-4 text-sm"
    >
      {pending ? "Loggar ut …" : "Logga ut"}
    </Button>
  );
}
