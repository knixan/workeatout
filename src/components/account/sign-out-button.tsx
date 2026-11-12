"use client";

import { LogOut } from "lucide-react";

import { useSignOut } from "@/components/account/use-sign-out";
import { Button } from "@/components/ui/button";

/** Loggar ut den här enheten. Andra enheter är kvar inloggade. */
export function SignOutButton() {
  const { pending, signOut } = useSignOut();

  return (
    <Button
      variant="outline"
      onClick={signOut}
      disabled={pending}
      aria-busy={pending || undefined}
      className="h-11 shrink-0 gap-2 px-4 text-sm font-semibold"
    >
      <LogOut aria-hidden />
      {pending ? "Loggar ut …" : "Logga ut"}
    </Button>
  );
}
