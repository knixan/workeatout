"use client";

import { deleteFoodLogEntries } from "@/lib/actions/food-log";
import { notifyError, notifyResult, notifySuccessWithUndo } from "@/lib/notify";
import type { ActionResultWithData } from "@/lib/schemas/action-result";

/**
 * Visar svaret efter att något loggats. Gick det bra finns **Ångra** i
 * notisen: den tar bort just de poster som skapades.
 */
export function notifyLogged(
  result: ActionResultWithData<{ entryIds: string[] }>,
) {
  if (!result.ok) {
    notifyError(result.error);
    return;
  }
  const { entryIds } = result.data;
  notifySuccessWithUndo(result.message, () => {
    void deleteFoodLogEntries({ entryIds }).then((undo) =>
      notifyResult(
        undo.ok ? { ok: true, message: "Ångrat – inget loggades" } : undo,
      ),
    );
  });
}
