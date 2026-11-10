# Workeatout

Träning och kost i en app: välj träningsupplägg och kost för veckan och få en veckomeny och en inköpslista. Byggs som en PWA.

Next.js 16 · Prisma 7 (PostgreSQL/Neon) · better-auth · shadcn/Tailwind v4 · zod · Resend

## Kom igång

```bash
pnpm install
cp .env.example .env    # fyll i värdena (se nedan)
pnpm db:migrate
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

Fler läggs till här, i `.env.example` och i `src/lib/env.ts` när de behövs.

## Kommandon

```bash
pnpm dev | build | lint | typecheck | test | format
pnpm db:generate | db:migrate | db:studio
```

Regler för kod och AI-agenter: [AGENTS.md](AGENTS.md). Planering: [GitHub Project 19](https://github.com/users/knixan/projects/19/views/2).
