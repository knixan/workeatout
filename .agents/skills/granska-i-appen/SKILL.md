---
name: granska-i-appen
description: 'Steg 4 i arbetsflödet: prova en ändring i den riktiga appen. Starta pnpm dev, logga in som medlem eller admin, klicka flödet som en användare, ta och ÖPPNA skärmbilder av varje läge (ljust/mörkt, telefon/dator, 320 px), läs konsolen och jämför det som syns med det som sparats. Use after building and before $granska-mot-planen, and again after fixes that show in the UI. Triggers on "prova i appen", "testa hur det blev", "ta skärmbilder", "visuell QA", "granska i UI", "$granska-i-appen".'
---

# Granska i appen

Vitest räknar ingen layout och klickar inte som en medlem. Ett grönt test på vad som
**sparades** säger inget om vad som **syns**. Det här steget fångar det.

## 1. Starta

- Kolla först om en dev-server redan går (`http://localhost:3000`). Next tillåter en
  dev-server per mapp; en andra `pnpm dev` stannar och visar adressen till den som går.
- Annars: `pnpm dev` i en pågående terminalsession. Första sidan kompileras kallt, ladda den en
  gång innan du mäter.
- Öppna `http://localhost:3000`, inte `127.0.0.1`: kakorna och `BETTER_AUTH_URL` gäller
  värdnamnet.
- Databasen är Neon (testdata). Kör aldrig `prisma migrate reset` eller raderar data för
  att få fram ett läge. Behövs data: skapa den via appen eller fråga.

## 2. Kom in

- **Publika sidor** (`/recept`, `/traning`, `/artiklar`, startsidan): ingen inloggning.
- **Inloggat** (`/vecka`, `/inkopslista`, `/konto`) och **admin** (`/admin`): registrera
  inte ett nytt konto via `/registrera`. Det skickar ett riktigt mejl via Resend och
  kontot kräver bekräftad e-post. Be användaren om ett testkonto (medlem och admin) första
  gången. Skriv aldrig lösenordet i repot, i en skärmbild eller i chatten igen.
- Går det inte att logga in: säg det, och granska det som går att nå. Skriv vilka lägen
  du inte kunde se.

## 3. Verktyg och skärmbilder

- Använd det webbläsarverktyg som Codex-sessionen har tillgång till för att klicka, läsa konsol, nätverk och DOM samt ta skärmbilder. Saknas webbläsaråtkomst, redovisa vilka lägen som återstår och håll steget öppet.
- Lägg egna skript och skärmbilder i en tillfällig katalog, aldrig i repot.
- **Gissa inte en etikett, slå upp den** i komponenten under `src/components/<område>/`.
- Mörkt läge: next-themes sätter klassen `.dark` på `<html>`. Välj läget i navbaren
  eller sätt `localStorage.theme = "dark"` före laddning, och kontrollera klassen.

## 4. Vad du provar, som en medlem, inte som koden

Gå flödet från början med riktiga klick:

- **Varje läge:** tomt, fyllt, laddning, fel. Ljust och mörkt. Telefon (390 px) och dator.
  Smalaste skärmen (320 px): mät `document.documentElement.scrollWidth > clientWidth`.
- **Mobil först:** stora tryckytor, inget som hamnar under tummen eller utanför skärmen.
  Inköpslistan ska gå att bocka av med en hand i affären.
- **Det sparade mot det synliga:** spara, ladda om sidan, öppna igen. Står samma sak kvar?
- **Ångra:** gå det att ta bort, byta tillbaka, bocka ur? Prova båda håll, inte bara på.
- **Det som hänger ihop:** byt ett recept i menyn, följer inköpslistan och kcal med? Ändra
  antal dagar, ändra portioner, börja om. Avpublicera ett recept i admin, vad ser medlemmen?
- **Behörighet:** öppna sidan utloggad och som vanlig medlem. Ska den inte nås, ska den
  inte heller nås via direktlänk.
- **Texter:** svenska, inga tekniska fel ("Something went wrong", Prisma-fel), näringsvärden
  som ungefärliga ("ca").
- **Konsolen:** läs `console` och `pageerror` under hela körningen. Nya varningar räknas
  (hydrering, nycklar, bilder).
- **Tillgänglighet** vid nytt UI: kontrast mot temat (se `AGENTS.md` § UI), etiketter på
  knappar med bara ikon, fokus synligt med tangentbordet.

## 5. Öppna bilderna

Ta en skärmbild efter varje steg och **öppna den**. En bild som aldrig öppnats är ingen
granskning. Leta efter tomma rutor, text som bryts konstigt, saker som sticker ut, låg
kontrast, fel färg i mörkt läge.

## Ut

- Skärmbilderna visade i chatten (Markdown-bild med full sökväg).
- En kort lista: **vad jag såg** · **vad som var fel** · **vad jag inte kunde prova** (och varför).
- **Prova själv**, högst sex rader, så att användaren ser det med egna ögon:

  ```
  Prova själv
  • Öppna http://localhost:3000/vecka på telefonen eller i smalt fönster
  • Välj ett recept till Dag 2, lunch
  • Rätt: <exakt vad som ska synas, t.ex. havregryn blir en rad, ca 1 200 kcal>
  • Ladda om sidan, valet ska stå kvar
  ```

- Fel du hittar rättas och provas om innan nästa steg. Steget är klart först när
  användaren sagt att det ser rätt ut.
