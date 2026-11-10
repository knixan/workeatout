// Mejlens innehåll: ämne, text och HTML. Rena funktioner – själva sändningen
// ligger i src/lib/email.ts.
//
// Text från användare (namn) escapas alltid i HTML. Och den hamnar aldrig i
// mejl till en obekräftad adress: vem som helst kan registrera sig med någon
// annans e-post och skriva en falsk länk som namn – mejlet kommer då från oss.
//
// Färgerna är hexkoder från temat i globals.css – e-postklienter förstår inte
// CSS-variabler.

export type EmailContent = {
  subject: string;
  text: string;
  html: string;
};

/** Gör text säker att stoppa in i HTML, även i attribut. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Enkel, läsbar HTML med en knapp. Inga bilder och ingen spårning. */
function layout(
  paragraphs: string[],
  button?: { href: string; label: string },
) {
  const body = paragraphs
    .map((text) => `<p style="margin:0 0 16px">${text}</p>`)
    .join("");
  const cta = button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(button.href)}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#4a6e4a;color:#ffffff;text-decoration:none;font-weight:600">${escapeHtml(button.label)}</a></p>`
    : "";
  return `<!doctype html><html lang="sv"><body style="margin:0;padding:24px;font-family:system-ui,-apple-system,sans-serif;font-size:16px;line-height:1.5;color:#052310;background:#f5f7f4"><div style="max-width:480px;margin:0 auto;padding:24px;border-radius:12px;background:#ffffff">${body}${cta}<p style="margin:24px 0 0;font-size:14px;color:#536357">Workeatout</p></div></body></html>`;
}

/** Hur länge länken i bekräftelsemejlet gäller. Samma som `expiresIn` i auth.ts. */
export const VERIFICATION_LINK_HOURS = 1;

/**
 * Länken för att bekräfta e-postadressen. Utan namn – adressen är inte
 * bekräftad, så namnet kan vara skrivet av någon annan (se överst).
 */
export function verificationEmail({ url }: { url: string }): EmailContent {
  const intro = `Välkommen till Workeatout! Bekräfta din e-postadress för att komma igång.`;
  const expires = `Länken gäller i ${VERIFICATION_LINK_HOURS} timme. Har du inte skapat något konto kan du strunta i det här mejlet.`;
  return {
    subject: "Bekräfta din e-postadress",
    text: `Hej!\n\n${intro}\n\n${url}\n\n${expires}\n\nWorkeatout`,
    html: layout(["Hej!", intro, expires], {
      href: url,
      label: "Bekräfta e-postadressen",
    }),
  };
}

/** Hur länge länken för att återställa lösenordet gäller. Samma som i auth.ts. */
export const PASSWORD_RESET_LINK_HOURS = 1;

/**
 * Länken för att välja ett nytt lösenord. Utan namn – kontot kan vara
 * obekräftat, och då kan namnet vara skrivet av någon annan (se överst).
 */
export function passwordResetEmail({ url }: { url: string }): EmailContent {
  const intro = `Du har bett om att få välja ett nytt lösenord till Workeatout.`;
  const expires = `Länken gäller i ${PASSWORD_RESET_LINK_HOURS} timme och fungerar en gång. När du har bytt lösenord loggas alla dina inloggningar ut.`;
  const notYou = `Har du inte bett om det kan du strunta i det här mejlet – ditt lösenord är oförändrat.`;
  return {
    subject: "Välj ett nytt lösenord",
    text: `Hej!\n\n${intro}\n\n${url}\n\n${expires}\n\n${notYou}\n\nWorkeatout`,
    html: layout(["Hej!", intro, expires, notYou], {
      href: url,
      label: "Välj nytt lösenord",
    }),
  };
}

/**
 * Till den som redan har ett konto, när någon försöker registrera sig med
 * samma e-post. Sidan säger samma sak som för en ny medlem, så det här mejlet
 * är enda stället där det framgår att kontot redan finns. Namnet är det
 * befintliga kontots (bekräftat eller skrivet av ägaren), inte det nya försökets.
 */
export function existingAccountEmail({
  name,
  signInUrl,
}: {
  name: string;
  signInUrl: string;
}): EmailContent {
  const info = `Någon försökte nyss skapa ett konto på Workeatout med din e-postadress. Du har redan ett konto, så inget nytt skapades.`;
  const action = `Var det du? Logga in med ditt vanliga lösenord. Var det inte du kan du strunta i det här mejlet – ditt konto är oförändrat.`;
  return {
    subject: "Du har redan ett konto på Workeatout",
    text: `Hej ${name}!\n\n${info}\n\n${action}\n\n${signInUrl}\n\nWorkeatout`,
    html: layout([`Hej ${escapeHtml(name)}!`, info, action], {
      href: signInUrl,
      label: "Logga in",
    }),
  };
}
