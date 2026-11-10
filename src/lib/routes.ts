// Appens adresser som används på fler än ett ställe (sidor, proxy, formulär).
// Ingen server-only – klientkomponenter behöver dem också.

export const ROUTES = {
  home: "/",
  signIn: "/logga-in",
  signUp: "/registrera",
  /** Efter registreringen: "Kolla din e-post", med "Skicka igen". */
  checkEmail: "/kolla-din-e-post",
  /** Dit länken i bekräftelsemejlet leder (better-auths callbackURL). */
  verifyEmail: "/bekrafta-e-post",
  /** Be om en länk för att välja nytt lösenord. */
  forgotPassword: "/glomt-losenord",
  /** Dit länken i återställningsmejlet leder (better-auths redirectTo), med ?token=. */
  resetPassword: "/aterstall-losenord",
  /** Dit man kommer efter inloggningen. */
  week: "/vecka",
  /** Mitt konto: namn, lösenord, logga ut överallt, radera kontot. */
  account: "/konto",
  terms: "/villkor",
  privacy: "/integritet",
} as const;
