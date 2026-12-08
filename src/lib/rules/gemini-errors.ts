// Fel från Gemini API (@google/genai) → ett fel som användaren kan åtgärda.
// Googles egen feltext skickas aldrig vidare: den kan innehålla delar av
// svaret eller nyckeln. Texterna finns i GEMINI_ERRORS (src/lib/schemas/gemini.ts).

export type GeminiErrorKind = "invalidKey" | "quota" | "overloaded" | "timeout";

/** HTTP-status från SDK:ns ApiError (name "ApiError", fältet status). */
function apiErrorStatus(error: Error): number | null {
  if (error.name !== "ApiError") {
    return null;
  }
  const status = (error as Error & { status?: unknown }).status;
  return typeof status === "number" ? status : null;
}

/**
 * Vilket slags fel det är, eller `null` för okända fel (då visar anroparen
 * det allmänna felet).
 */
export function geminiErrorKind(error: unknown): GeminiErrorKind | null {
  if (!(error instanceof Error)) {
    return null;
  }
  const status = apiErrorStatus(error);

  // httpOptions.timeout: klienten avbryter, eller Google svarar 504.
  if (
    error.name === "AbortError" ||
    error.name === "TimeoutError" ||
    status === 504 ||
    status === 408
  ) {
    return "timeout";
  }
  if (status === null) {
    return null;
  }
  // Google svarar 400 API_KEY_INVALID när nyckeln är fel eller borttagen.
  if (
    status === 401 ||
    status === 403 ||
    (status === 400 &&
      /API_KEY_INVALID|API key not valid|API key expired/i.test(error.message))
  ) {
    return "invalidKey";
  }
  if (status === 429) {
    return "quota";
  }
  if (status === 500 || status === 503) {
    return "overloaded";
  }
  return null;
}

/** Feltyp och status för serverloggen – aldrig meddelandet. */
export function geminiErrorLogText(error: unknown): string {
  if (!(error instanceof Error)) {
    return typeof error;
  }
  const status = apiErrorStatus(error);
  return status === null ? error.name : `${error.name} ${status}`;
}
