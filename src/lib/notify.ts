import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/schemas/action-result";

// Notiser anropas från klientkomponenter – inte från servern. En server action
// returnerar ett ActionResult, och formuläret visar det med `notifyResult`.

export function notifySuccess(message: string) {
  toast.add({ title: message, type: "success" });
}

export function notifyError(error: string) {
  // "high" läses upp direkt av skärmläsare, i stället för när det blir tyst.
  toast.add({ title: error, type: "error", priority: "high" });
}

/** Så länge en notis med Ångra syns – längre än vanligt, så att man hinner. */
const UNDO_TIMEOUT_MS = 8000;

/** Det gick bra, med **Ångra** i notisen. `onUndo` körs när man trycker på den. */
export function notifySuccessWithUndo(message: string, onUndo: () => void) {
  const id = toast.add({
    title: message,
    type: "success",
    timeout: UNDO_TIMEOUT_MS,
    actionProps: {
      children: "Ångra",
      onClick: () => {
        toast.close(id);
        onUndo();
      },
    },
  });
}

export function notifyResult(result: ActionResult) {
  if (result.ok) {
    notifySuccess(result.message);
  } else {
    notifyError(result.error);
  }
}
