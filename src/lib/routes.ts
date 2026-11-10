// Appens adresser som används på fler än ett ställe (sidor, proxy, formulär).
// Ingen server-only – klientkomponenter behöver dem också.

export const ROUTES = {
  home: "/",
  signIn: "/logga-in",
  signUp: "/registrera",
  /** Dit man kommer efter inloggningen. */
  week: "/vecka",
  terms: "/villkor",
  privacy: "/integritet",
} as const;
