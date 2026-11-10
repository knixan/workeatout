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

export function notifyResult(result: ActionResult) {
  if (result.ok) {
    notifySuccess(result.message);
  } else {
    notifyError(result.error);
  }
}
