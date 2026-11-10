import { describe, expect, it } from "vitest";

import {
  escapeHtml,
  existingAccountEmail,
  passwordResetEmail,
  verificationEmail,
} from "@/lib/rules/email-content";

const url =
  "https://workeatout.se/api/auth/verify-email?token=abc&callbackURL=%2Fbekrafta-e-post";

describe("escapeHtml", () => {
  it("gör taggar och citattecken ofarliga", () => {
    expect(escapeHtml(`<a href="x">Anna & 'Bo'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Anna &amp; &#39;Bo&#39;&lt;/a&gt;",
    );
  });
});

describe("verificationEmail", () => {
  it("har länken både i texten och som knapp", () => {
    const mejl = verificationEmail({ url });
    expect(mejl.subject).toBe("Bekräfta din e-postadress");
    expect(mejl.text).toContain(url);
    expect(mejl.html).toContain(`href="${escapeHtml(url)}"`);
  });

  it("säger hur länge länken gäller", () => {
    expect(verificationEmail({ url }).text).toContain("gäller i 1 timme");
  });
});

describe("existingAccountEmail", () => {
  const signInUrl = "https://workeatout.se/logga-in";

  it("hälsar med namnet och länkar till inloggningen", () => {
    const mejl = existingAccountEmail({ name: "Anna", signInUrl });
    expect(mejl.text).toContain("Hej Anna!");
    expect(mejl.text).toContain(signInUrl);
    expect(mejl.html).toContain(`href="${signInUrl}"`);
  });

  it("escapar namnet i HTML", () => {
    const mejl = existingAccountEmail({
      name: '<a href="https://ond.example">Klicka</a>',
      signInUrl,
    });
    // Ingen klickbar länk – bara text.
    expect(mejl.html).not.toContain('<a href="https://ond.example"');
    expect(mejl.html).toContain("&lt;a href=&quot;https://ond.example");
  });
});

describe("passwordResetEmail", () => {
  const resetUrl =
    "https://workeatout.se/api/auth/reset-password/abc?callbackURL=%2Faterstall-losenord";

  it("har länken både i texten och som knapp", () => {
    const mejl = passwordResetEmail({ url: resetUrl });
    expect(mejl.subject).toBe("Välj ett nytt lösenord");
    expect(mejl.text).toContain(resetUrl);
    expect(mejl.html).toContain(`href="${escapeHtml(resetUrl)}"`);
  });

  it("säger att länken gäller en gång och att andra inloggningar loggas ut", () => {
    const { text } = passwordResetEmail({ url: resetUrl });
    expect(text).toContain("gäller i 1 timme och fungerar en gång");
    expect(text).toContain("alla dina inloggningar ut");
  });
});
