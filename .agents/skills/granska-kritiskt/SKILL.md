---
name: granska-kritiskt
description: 'Steg 6 i arbetsflödet: granska en ändring kritiskt på fyra axlar: A inköpslista, kcal och recept (räknar det rätt?), B säkerhet och personuppgifter (session, ägarskap, admin, GDPR, fel som läcker), C UI/UX och text (mobil, tema, kontrast, svenska), D befintlig data och databas (sparade menyer, migreringar, avpublicering). Graderar fynd P0–P3 och prövar varje fynd innan rättning. Use after $granska-mot-planen, or when the user asks to review critically. Triggers on "granska kritiskt", "kritisk granskning", "red team", "är det här rätt", "$granska-kritiskt". Not a general bug hunt: that is /review.'
---

# Granska kritiskt

`$granska-mot-planen` frågar "gjorde vi det vi sa?". Det här steget frågar "är det vi sa
**rätt**, för medlemmen, för admin och för deras data?". En plan kan vara uppfylld och
inköpslistan ändå fel.

## 1. Vad granskas

Jobbet sker på `main` och användaren committar själv. Diffen är därför:

- argumentet om det finns (`HEAD~3`, en commit, `#12`: commits med `#12` i meddelandet),
- annars det som inte är committat: `git status --short` och `git diff HEAD`. Nya filer
  syns inte i `git diff`, läs dem direkt.

Läs planfilen om det finns en. Kör bara de axlar diffen rör:

| Axel                                | Rörs när diffen har …                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **A. Inköpslista, kcal och recept** | `src/lib/rules/` (shopping-list, nutrition, day-kcal, portion, week-plan, ingredient-*), recept, ingredienser, enheter, seed    |
| **B. Säkerhet och personuppgifter** | `src/lib/actions/`, `src/lib/services/`, `auth.ts`, `session.ts`, `proxy.ts`, `/api`, admin, uppladdning, mejl, ny användardata |
| **C. UI/UX och text**               | `.tsx`, `globals.css`, texter, mejl, notiser                                                                                    |
| **D. Befintlig data och databas**   | `prisma/schema.prisma`, migreringar, seed, något som sparas eller läses från sparad data                                        |

## 2. Axlarna, vad som granskas och mot vad

**A. Inköpslista, kcal och recept, mot reglerna i `AGENTS.md` § Domänregler**

- Räkna ett exempel för hand med tal (5 frukostar med 1 dl havregryn, 2 recept med lök i
  `st`, en ingrediens efter smak, vatten som basvara) och jämför med vad koden ger. Skriv
  ett test om det saknas.
- En rad per ingrediens, fast enhet per ingrediens, ingen omräkning. Basvaror kommer inte
  med. "Har hemma", plockad och egen mängd fungerar och nollställs vid "börja om".
- Tomma måltider kommer inte med. Portioner skalar mängd och kcal lika.
- Näringsvärden visas som ungefärliga. Inga kcal-mål eller kostråd i texter.

**B. Säkerhet och personuppgifter, mot `AGENTS.md` § Domänregler och § Gör så här**

- Varje action: session först, zod `safeParse`, service, `revalidatePath`, `ActionResult`.
  Användar-id från sessionen, aldrig från formulär eller URL.
- Varje service tar `userId` och filtrerar på det i frågan. Varje id från klienten
  kontrolleras mot ägaren.
- Admin: `role === "admin"` kontrolleras på servern i varje sida och action, inte bara i
  layouten. Admin ser inte medlemmarnas menyer.
- Användardata hämtas med uttrycklig `select`. Inget `err.message` till klienten.
- Ny användardata: med i radering (`onDelete: Cascade` eller `deleteAccountLeftovers`),
  exporten och integritetspolicyn. Hälsodata kräver samtycke.
- Nya miljövariabler i `env.ts`, `.env.example`, README och `ci.yml`. Inga hemligheter i
  `NEXT_PUBLIC_`.
- Osäker på ett API (better-auth, Prisma, Next)? Slå upp i dokumentationen, gissa inte.

**C. UI/UX och text, mot `AGENTS.md` § UI**

- Komponenter i `src/components/<område>/`, inte i `src/app/`. Base UI, ingen `asChild`.
- Bara färgtokens från temat, inga hexkoder eller Tailwinds standardfärger. Kontrasten
  räknad där färger bytts (`highlight` på `surface-3`/`surface-4` klarar inte AA).
- Mobil först: tryckytor, 320 px utan sidscroll, inköpslistan med en hand.
- Texter: svenska, korta, säger vad användaren gör nu. Inga tankstreck mitt i meningar.
  En ruta som bara upprepar valet är meningslös.
- Skärmbilderna från `$granska-i-appen` är underlaget: titta på dem igen med de här
  frågorna.

**D. Befintlig data och databas, mot `AGENTS.md` § Databas**

- Öppna en meny och en inköpslista som sparades **före** ändringen. Visas de likadant?
- Migreringen: raderar eller döper den om något? Nya kolumner nullable eller med default?
  Säg till användaren om data försvinner. `migrate reset` aldrig utan uttryckligt ja.
- Recept som används raderas inte, de avpubliceras. Enheten på en använd ingrediens
  ändras inte.
- Seed skapar bara det som saknas och skriver inte över det admin ändrat.
- Vem mer läser samma fält? Sök efter fältnamnet i `src/` (sidor, services, export).

## 3. Underagenter, bara när diffen är stor

Är diffen stor (många filer, flera axlar) kan en underagent (`default` i Codex) ta en
axel. Högst tre samtidigt. Ge den bara: diffkommandot, planfilens sökväg, axelns frågor
ovan och raden "Granska bara, ändra inga filer, starta inga skills eller agenter."
Starta varje granskare med egen kontext där verktyget stöder det. Ge den aldrig din egen sammanfattning av arbetet.

## 4. Gradera, och pröva varje fynd

- **P0** fel i inköpslistan eller kcal, förlorad eller läckt data, en användare ser
  någon annans data, admin-kontroll saknas
- **P1** något som inte går att göra, en sparning som inte syns efter omladdning, GDPR
  saknas för ny data
- **P2** synligt fel som användaren märker (text, etikett, layout på telefon, kontrast)
- **P3** kantfall, kosmetik, förbättring

Ett fynd är **bekräftat** först när du reproducerat det och hittat varför. Avvisar du ett
fynd: säg mekanismen som gör att det fungerar, inte bara att det fungerade där du tittade.
Behövs ett beslut som bara användaren kan ta: lägg det under "Frågor".

## Ut

```
## Granska kritiskt, <axlarna som kördes>
P0/P1/P2/P3 per fynd: vad · var (fil:rad eller skärmbild) · regel (AGENTS.md §) · bekräftat ja/nej
Avvisade: <fynd>, <varför det inte håller>
Frågor: <beslut som behövs från användaren>
Inte granskat: <axel>, <varför>
```

Rätta bekräftade P0 till P2. P0 och P1 får ett test som faller före rättningen, P2 bara
om samma fel kommit tillbaka. Sedan steg 6 i `$arbetsflode`.

Ett fel som är värt ett test blir ett test, inte en rad här. Den här skillen ska vara
lika kort om ett år.
