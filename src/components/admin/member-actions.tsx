"use client";

import {
  Ban,
  EllipsisVertical,
  LogOut,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  banMember,
  removeMember,
  setMemberRole,
  signOutMember,
  unbanMember,
} from "@/lib/actions/admin-members";
import { notifyResult } from "@/lib/notify";
import type { ActionResult } from "@/lib/schemas/action-result";

type MemberActionsProps = {
  memberId: string;
  name: string;
  isAdmin: boolean;
  banned: boolean;
};

/** Det som kräver en bekräftelse innan det görs. */
type Confirmable = "make-admin" | "remove-admin" | "ban" | "remove";

const itemClass =
  "min-h-11 gap-3 px-3 text-sm [&_svg:not([class*='size-'])]:size-4";

/**
 * Menyn på en medlem: roll, spärr, logga ut överallt och radera. Visas inte
 * på admins eget konto – servern stoppar det också (canManageMember).
 */
export function MemberActions({
  memberId,
  name,
  isAdmin,
  banned,
}: MemberActionsProps) {
  const [pending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState<Confirmable | null>(null);

  function run(action: () => Promise<ActionResult>) {
    startTransition(async () => {
      const result = await action();
      notifyResult(result);
      if (result.ok) {
        setConfirm(null);
      }
    });
  }

  const userId = memberId;
  const confirmations: Record<
    Confirmable,
    {
      title: string;
      description: string;
      label: string;
      destructive: boolean;
      action: () => Promise<ActionResult>;
    }
  > = {
    "make-admin": {
      title: "Göra medlemmen till admin?",
      description: `${name} kommer att kunna ändra recept och ingredienser och hantera alla medlemmar – också dig.`,
      label: "Gör till admin",
      destructive: false,
      action: () => setMemberRole({ userId, role: "admin" }),
    },
    "remove-admin": {
      title: "Ta bort admin-rollen?",
      description: `${name} blir en vanlig medlem och kommer inte längre åt admin.`,
      label: "Ta bort rollen",
      destructive: false,
      action: () => setMemberRole({ userId, role: "user" }),
    },
    ban: {
      title: "Spärra medlemmen?",
      description: `${name} loggas ut på alla enheter och kan inte logga in förrän du häver spärren. Kontot och uppgifterna finns kvar.`,
      label: "Spärra",
      destructive: true,
      action: () => banMember({ userId }),
    },
    remove: {
      title: "Radera kontot?",
      description: `${name}s konto, veckomeny och inköpslista raderas. Det går inte att ångra.`,
      label: "Radera kontot",
      destructive: true,
      action: () => removeMember({ userId }),
    },
  };
  const current = confirm ? confirmations[confirm] : null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Hantera ${name}`}
          disabled={pending}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-popup-open:bg-accent"
        >
          <EllipsisVertical aria-hidden className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 p-1.5">
          {isAdmin ? (
            <DropdownMenuItem
              className={itemClass}
              onClick={() => setConfirm("remove-admin")}
            >
              <ShieldOff aria-hidden />
              Ta bort admin-rollen
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className={itemClass}
              onClick={() => setConfirm("make-admin")}
            >
              <ShieldCheck aria-hidden />
              Gör till admin
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className={itemClass}
            onClick={() => run(() => signOutMember({ userId }))}
          >
            <LogOut aria-hidden />
            Logga ut på alla enheter
          </DropdownMenuItem>
          {banned ? (
            <DropdownMenuItem
              className={itemClass}
              onClick={() => run(() => unbanMember({ userId }))}
            >
              <UserCheck aria-hidden />
              Häv spärren
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className={itemClass}
              onClick={() => setConfirm("ban")}
            >
              <Ban aria-hidden />
              Spärra
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            className={itemClass}
            onClick={() => setConfirm("remove")}
          >
            <Trash2 aria-hidden />
            Radera kontot
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={current !== null}
        onOpenChange={(open) => {
          if (!open && !pending) {
            setConfirm(null);
          }
        }}
      >
        <AlertDialogContent>
          {current && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>{current.title}</AlertDialogTitle>
                <AlertDialogDescription>
                  {current.description}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={pending}>Avbryt</AlertDialogCancel>
                <Button
                  type="button"
                  variant={current.destructive ? "destructive" : "default"}
                  disabled={pending}
                  onClick={() => run(current.action)}
                >
                  {current.label}
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
