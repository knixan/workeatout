import "server-only";
import { Resend } from "resend";

import { env } from "@/lib/env";
import {
  existingAccountEmail,
  passwordResetEmail,
  verificationEmail,
  type EmailContent,
} from "@/lib/rules/email-content";
import { ROUTES } from "@/lib/routes";

// Sändning av mejl med Resend. En funktion per mejl, texterna ligger i
// src/lib/rules/email-content.ts. Anropas från better-auth (src/lib/auth.ts)
// inuti `after()`, så att svaret inte väntar på mejlet.
//
// E-postadresser loggas aldrig – inte heller i felmeddelanden.

const resend = new Resend(env.RESEND_API_KEY);

async function send(to: string, content: EmailContent): Promise<void> {
  try {
    const { error } = await resend.emails.send({
      from: env.EMAIL_FROM,
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    });
    if (error) {
      // Bara feltypen – Resends meddelande kan innehålla adressen.
      console.error(
        `Mejlet "${content.subject}" gick inte iväg: ${error.name}`,
      );
    }
  } catch {
    console.error(`Mejlet "${content.subject}" gick inte iväg: nätverksfel`);
  }
}

export function sendVerificationEmail(to: string, url: string) {
  return send(to, verificationEmail({ url }));
}

export function sendPasswordResetEmail(to: string, url: string) {
  return send(to, passwordResetEmail({ url }));
}

export function sendExistingAccountEmail(to: string, name: string) {
  return send(
    to,
    existingAccountEmail({
      name,
      signInUrl: new URL(ROUTES.signIn, env.BETTER_AUTH_URL).toString(),
    }),
  );
}
