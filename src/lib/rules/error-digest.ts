// Felsidorna (error.tsx, global-error.tsx) får det kastade värdet som
// `unknown`. Användaren får bara se `digest`, en kod som går att matcha mot
// serverns logg. `message` visas aldrig: det kan läcka detaljer om databasen.

/** Felkoden (digest) från ett fel som Next skickat från servern, annars undefined. */
export function errorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }
  const { digest } = error;
  return typeof digest === "string" && digest.length > 0 ? digest : undefined;
}
