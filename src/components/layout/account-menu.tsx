"use client";

import { CircleUser, LogOut, Shield, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/actions/auth";
import { notifyResult } from "@/lib/notify";
import { ROUTES } from "@/lib/routes";

type AccountMenuProps = {
  name: string;
  /** Visar länken till admin. Själva skyddet sitter i varje adminsida. */
  isAdmin: boolean;
};

const itemClass =
  "min-h-11 gap-3 px-3 text-sm [&_svg:not([class*='size-'])]:size-4";

/** Kontomenyn i navbaren: Mitt konto, Admin (för admins) och Logga ut. */
export function AccountMenu({ name, isAdmin }: AccountMenuProps) {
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Kontomeny för ${name}`}
        className="inline-flex h-11 max-w-48 items-center gap-2 rounded-md px-2 text-sm font-medium text-nav-foreground transition-colors outline-none hover:bg-nav-hover focus-visible:ring-2 focus-visible:ring-nav-highlight data-popup-open:bg-nav-hover"
      >
        <CircleUser aria-hidden className="size-6 shrink-0" />
        <span className="hidden truncate lg:inline">{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 p-1.5">
        <DropdownMenuLabel className="truncate px-3 text-sm">
          {name}
        </DropdownMenuLabel>
        <DropdownMenuLinkItem
          render={<Link href={ROUTES.account} />}
          className={itemClass}
        >
          <UserRound aria-hidden />
          Mitt konto
        </DropdownMenuLinkItem>
        {isAdmin && (
          <DropdownMenuLinkItem
            render={<Link href={ROUTES.admin} />}
            className={itemClass}
          >
            <Shield aria-hidden />
            Admin
          </DropdownMenuLinkItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSignOut}
          disabled={pending}
          className={itemClass}
        >
          <LogOut aria-hidden />
          {pending ? "Loggar ut …" : "Logga ut"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
