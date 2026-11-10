# Workeatout

Träning och kost i en app: välj träningsupplägg och kost för veckan och få en veckomeny och en inköpslista. Byggs som en PWA.

Next.js 16 · Prisma 7 (PostgreSQL/Neon) · better-auth · shadcn/Tailwind v4 · zod · Resend

## Kom igång

```bash
pnpm install
cp .env.example .env    # fyll i värdena (se nedan)
pnpm db:migrate
pnpm db:seed            # v1:s recept och ingredienser (skapar bara det som saknas)
pnpm dev                # http://localhost:3000
```

## Miljövariabler

| Variabel             | Vad                                                                          |
| -------------------- | ---------------------------------------------------------------------------- |
| `DATABASE_URL`       | Neon, pooled-anslutning (`-pooler` i värdnamnet) – appen                     |
| `DIRECT_URL`         | Neon, direkt anslutning – Prisma CLI (migreringar)                           |
| `BETTER_AUTH_SECRET` | better-auth: signerar sessionskakor. `openssl rand -base64 32`, en per miljö |
| `BETTER_AUTH_URL`    | better-auth: appens adress, t.ex. `http://localhost:3000`                    |
| `RESEND_API_KEY`     | Resend: API-nyckel med bara "Sending access" för domänen                     |
| `EMAIL_FROM`         | Avsändare, t.ex. `Workeatout <noreply@workeatout.se>`                        |
| `UPLOADTHING_TOKEN`  | UploadThing (receptbilder): token från dashboarden under API Keys            |

Fler läggs till här, i `.env.example` och i `src/lib/env.ts` när de behövs.

## Första admin

Rollerna är `user` (alla nya medlemmar) och `admin`. Rollen kan inte sättas vid registrering eller av användaren själv – den första admin skapas med better-auths CLI, mot databasen i `.env`:

```bash
pnpm dlx auth@1.7 create-admin --email du@exempel.se --name "Ditt namn" --role admin
```

- Lösenordet frågas efter. Skriv det inte som `--password` – då hamnar det i skalhistoriken.
- E-posten blir verifierad direkt. Använd en adress som inte redan har ett konto.
- Finns det redan användare frågar CLI:t om du är säker (`--yes` hoppar över frågan).
- Ska en befintlig medlem bli admin: sätt `role` till `admin` i `pnpm db:studio`. Fler admins efter det kan en admin utse.

Behörigheterna finns i `src/lib/rules/permissions.ts`. Admin kan inte impersonera medlemmar, byta deras lösenord eller e-post.

## Kommandon

```bash
pnpm dev | build | lint | typecheck | test | format
pnpm db:generate | db:migrate | db:seed | db:studio
```

**Seed** (`prisma/seed.ts`, data i `prisma/seed-data/`) skapar bara recept och ingredienser som saknas och ändrar aldrig befintliga rader. `pnpm db:seed -- --dry-run` visar vad som skulle skapas. Den körs aldrig automatiskt – mot produktion bara manuellt, med produktionens `DIRECT_URL`.

Regler för kod och AI-agenter: [AGENTS.md](AGENTS.md). Planering: [GitHub Project 19](https://github.com/users/knixan/projects/19/views/2).
