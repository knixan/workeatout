# Workeatout

Kost och träning i en app. Medlemmen väljer recept till sin meny för 1–7 dagar och får en sammanräknad inköpslista och en ungefärlig kcal-sammanställning per dag. På Min vecka finns också ett eget träningsschema, och i matdagboken loggar medlemmen vad hen äter (från menyn, livsmedel eller streckkod). En admin lägger till recept och ingredienser och ser medlemmarna. De färdiga träningsprogrammen på `/traning` är tills vidare hårdkodade från v1. Webben byggs som en PWA först.

> **Privat projekt.** Får användas i utbildningssyfte, se [Licens och användning](#licens-och-användning).

Next.js 16 · React 19 · Prisma 7 (PostgreSQL/Neon) · better-auth 1.7 · shadcn (Base UI) / Tailwind v4 · zod 4 · Resend · UploadThing · Vitest

## Vad finns

| Del     | Sidor                                                                                                                        |
| ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Publikt | Startsidan, `/recept` (sök, filter, recept i dialog), `/traning` (program, Lägg i min vecka), `/artiklar/…`                  |
| Konto   | `/registrera`, `/logga-in`, e-postverifiering, glömt/återställ lösenord                                                      |
| Medlem  | `/vecka` (flikarna Kost och Träning), `/inkopslista`, `/dagbok` (matdagbok), `/konto` (namn, lösenord, export, radera konto) |
| Admin   | `/admin`: recept (skapa, ändra, avpublicera, bild), ingredienser, medlemmar                                                  |
| Juridik | `/integritet`, `/villkor`                                                                                                    |

Inköpslistan räknas fram från menyn varje gång (en rad per ingrediens, grupperad per kategori). Det enda som sparas är medlemmens val: plockad, har hemma och egen mängd.

## Kom igång

```bash
pnpm install
cp .env.example .env    # fyll i värdena (se nedan)
openssl rand -base64 32 # → GEMINI_ENCRYPTION_KEY i .env (tom i exemplet, servern startar inte utan den)
pnpm db:migrate
pnpm db:seed            # recept och ingredienser (skapar bara det som saknas)
pnpm db:import-livsmedel # Livsmedelsverkets livsmedel till matdagboken (ca 2 600, tar några minuter)
pnpm dev                # http://localhost:3000
```

## Miljövariabler

| Variabel                                                                   | Vad                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                             | Neon, pooled-anslutning (`-pooler` i värdnamnet), används av appen                                                                                                                                                                  |
| `DIRECT_URL`                                                               | Neon, direkt anslutning, används av Prisma CLI (migreringar och seed)                                                                                                                                                               |
| `BETTER_AUTH_SECRET`                                                       | better-auth: signerar sessionskakor. `openssl rand -base64 32`, en per miljö                                                                                                                                                        |
| `BETTER_AUTH_URL`                                                          | better-auth: appens adress, `http://localhost:3000` lokalt och `https://www.workeatout.se` i produktion. SEO använder alltid `SITE_URL` i `src/lib/rules/seo.ts`                                                                    |
| `RESEND_API_KEY`                                                           | Resend: API-nyckel med bara "Sending access" för domänen                                                                                                                                                                            |
| `EMAIL_FROM`                                                               | Avsändare, t.ex. `Workeatout <noreply@workeatout.se>`                                                                                                                                                                               |
| `UPLOADTHING_TOKEN`                                                        | UploadThing (receptbilder): token från dashboarden under API Keys                                                                                                                                                                   |
| `GEMINI_ENCRYPTION_KEY`                                                    | Krypterar medlemmarnas egna Gemini-nycklar (foto i matdagboken). `openssl rand -base64 32`, en egen per miljö och aldrig samma som i ett annat projekt. Tom i `.env.example`. Servern vägrar starta med fel längd eller bara nollor |
| `GEMINI_ENCRYPTION_KEY_VERSION`                                            | Versionen av nyckeln ovan, `1` från början. Höjs vid rotation                                                                                                                                                                       |
| `GEMINI_PREVIOUS_ENCRYPTION_KEY`, `GEMINI_PREVIOUS_ENCRYPTION_KEY_VERSION` | Bara under en rotation: den gamla nyckeln och dess version                                                                                                                                                                          |
| `GEMINI_MODEL`                                                             | Valfri. Modellen som uppskattar maten, `gemini-3.6-flash` om den saknas                                                                                                                                                             |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                                 | Valfria. Logga in med Google, se nedan. Båda eller ingen                                                                                                                                                                            |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`                             | Valfria. Logga in med Facebook, se nedan. Båda eller ingen                                                                                                                                                                          |

Nya variabler läggs till här, i `.env.example`, i `src/lib/env.ts` och som platshållare i `.github/workflows/ci.yml`.

### Logga in med Google och Facebook

Knapparna visas bara för tjänster som har både id och hemlighet. Redirect-URI:n är `<BETTER_AUTH_URL>/api/auth/callback/<tjänst>`, alltså `http://localhost:3000/api/auth/callback/google` lokalt och `https://www.workeatout.se/api/auth/callback/google` i produktion (likadant med `facebook`). Lägg in båda hos tjänsten.

- **Google:** [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → Create credentials → OAuth client ID → Web application. Lägg in redirect-URI:erna under "Authorized redirect URIs". Under "OAuth consent screen": appens namn, länkar till `/integritet` och `/villkor`, och scopes `email`, `profile`, `openid`. Publicera appen (annars kan bara testanvändare logga in).
- **Facebook:** [Meta for Developers](https://developers.facebook.com/apps) → Create app → "Authenticate and request data from users with Facebook Login". Under Facebook Login → Settings: redirect-URI:erna under "Valid OAuth Redirect URIs". App ID och App Secret finns under App settings → Basic, där också länken till integritetspolicyn och en URL för radering av data (`/integritet`) ska stå. Byt appen till Live.
- Lägg variablerna i `.env` och i Vercel (Production och Preview). Preview-adresser byts för varje deploy, så inloggning med Google och Facebook fungerar bara på adresser som står hos tjänsten.

Apple kommer senare: det kräver ett betalt utvecklarkonto och en https-adress (fungerar inte på localhost).

### Rotera krypteringsnyckeln för Gemini

Medlemmarnas Gemini-nycklar är krypterade med `GEMINI_ENCRYPTION_KEY`. Byt så här, så att ingen nyckel blir oläslig:

1. Flytta den nuvarande nyckeln och versionen till `GEMINI_PREVIOUS_ENCRYPTION_KEY` och `GEMINI_PREVIOUS_ENCRYPTION_KEY_VERSION`.
2. Sätt en ny `GEMINI_ENCRYPTION_KEY` (`openssl rand -base64 32`) och höj `GEMINI_ENCRYPTION_KEY_VERSION`. Gör det i varje miljö: lokalt och i Vercel (Production och Preview).
3. Varje sparad nyckel krypteras om med den nya nästa gång medlemmen använder fotot. Ta bort de gamla variablerna när inga rader i `GeminiCredential` har den gamla versionen kvar.

## Första admin

Rollerna är `user` (alla nya medlemmar) och `admin`. Rollen kan inte sättas vid registrering eller av användaren själv. Den första admin skapas med better-auths CLI, mot databasen i `.env`:

```bash
pnpm dlx auth@1.7 create-admin --email du@exempel.se --name "Ditt namn" --role admin
```

- Lösenordet frågas efter. Skriv det inte som `--password`, då hamnar det i skalhistoriken.
- E-posten blir verifierad direkt. Använd en adress som inte redan har ett konto.
- Finns det redan användare frågar CLI:t om du är säker (`--yes` hoppar över frågan).
- Ska en befintlig medlem bli admin: sätt `role` till `admin` i `pnpm db:studio`. Fler admins efter det kan en admin utse under `/admin/medlemmar`.

Behörigheterna finns i `src/lib/rules/permissions.ts`. Admin kan inte impersonera medlemmar, byta deras lösenord eller e-post, och ser inte deras menyer.

## Kommandon

```bash
pnpm dev | build | lint | typecheck | test | format | format:check
pnpm db:generate | db:migrate | db:deploy | db:seed | db:import-livsmedel | db:studio
```

- **Seed** (`prisma/seed.ts`, data i `prisma/seed-data/`) skapar bara recept och ingredienser som saknas och ändrar aldrig befintliga rader. `pnpm db:seed -- --dry-run` visar vad som skulle skapas. Den körs aldrig automatiskt. Mot produktion bara manuellt, med produktionens `DIRECT_URL`. När datan väl är inne ändras recept i admin, inte i seed-datan.
- **Livsmedel** (`prisma/import-livsmedel.ts`) hämtar Livsmedelsverkets livsmedelsdatabas (CC BY 4.0) till tabellen `Food`, som matdagbokens sökning använder. Livsmedlen hittas på Livsmedelsverkets nummer, så den går att köra igen när databasen uppdateras. `-- --dry-run` hämtar utan att spara. Körs aldrig automatiskt. Mot produktion bara manuellt, med produktionens `DIRECT_URL`.
- **Migreringar i produktion:** `pnpm db:deploy` (`prisma migrate deploy`).

## Struktur

```
src/app/              sidor (route groups: (public), (member), (admin))
src/components/       alla komponenter, per område (recipes/, week-plan/, training-plan/, food-log/, admin/ …)
src/lib/services/     affärslogik mot databasen
src/lib/actions/      server actions (session → zod → service → revalidate)
src/lib/rules/        rena regler med tester (menyns dagar, inköpslista, kcal, matdagbok, träningsschema, behörighet)
src/lib/schemas/      zod-scheman, delas av formulär och server
prisma/               schema, migreringar, seed och seed-data
```

## CI och hosting

GitHub Actions (`.github/workflows/ci.yml`) kör vid push och PR mot `main`: `format:check`, `lint`, `typecheck`, `test` och `build`, samt ett säkerhetsjobb (`prisma validate`, `pnpm audit --prod`, gitleaks). Appen körs på Vercel med databasen på Neon. Dependabot föreslår uppdateringar varje vecka (Prisma låst till 7.x).

Regler för kod och AI-agenter: [AGENTS.md](AGENTS.md). Planering: [GitHub Project 19](https://github.com/users/knixan/projects/19/views/2).

## AI-skills (Claude Code)

Skills i `.claude/skills/` som körs med `/namn` i Claude Code:

| Skill                 | Vad den gör                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/arbetsflode`        | Arbetsgången för ett kanban-kort i sex steg: plan, samsyn, bygg och kontroller, prova i appen, granska mot planen, kritisk granskning.                               |
| `/grill-me`           | Frågar ut om en plan eller idé, högst 4 frågor per runda med ett förslag på svar, tills ni är överens.                                                               |
| `/granska-i-appen`    | Startar appen, klickar som en medlem och tar skärmbilder (ljust/mörkt, telefon/dator). Avslutar med "Prova själv".                                                   |
| `/granska-mot-planen` | Två underagenter: Planen (gör ändringen det planen eller kortet bad om?) och Reglerna (följer den AGENTS.md?). Startas bara av användaren. `/granska-mot-planen #12` |
| `/granska-kritiskt`   | Granskar inköpslista och kcal, säkerhet och personuppgifter, UI/UX och text, befintlig data. Fynd graderas P0–P3.                                                    |
| `/kanban`             | Visar tavlan, föreslår nästa kort, flyttar och skapar kort.                                                                                                          |

Granskarna till `/granska-mot-planen` ligger i `.claude/agents/`. `/quiz` och lärloggen är privata (gitignore).

## Licens och användning

Workeatout är ett privat projekt. Koden får läsas, kopieras och ändras i utbildningssyfte, till exempel i en kurs, på en skola eller för att lära sig själv. Annan användning, som att driva appen som en egen tjänst eller använda koden kommersiellt, kräver tillstånd från upphovspersonen.

Livsmedelsdatan kommer från Livsmedelsverkets livsmedelsdatabas (CC BY 4.0) och följer den licensen.
