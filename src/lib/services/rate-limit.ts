import "server-only";
import { after } from "next/server";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import {
  RATE_LIMITS,
  rateLimitKey,
  tooManyAttemptsMessage,
  type RateLimitRule,
  type RateLimitedAction,
} from "@/lib/rules/rate-limit";
import { RATE_LIMIT_RETENTION_HOURS } from "@/lib/rules/retention";

// Rate limiting för server actions. better-auths egen gräns gäller bara
// HTTP-anrop till /api/auth/*, inte auth.api – därför den här.
// Ingen userId: gränserna gäller innan någon är inloggad.

/**
 * Rader äldre än så här tas bort ibland. Längre än det längsta fönstret.
 * Står i integritetspolicyn – ändra i src/lib/rules/retention.ts.
 */
const CLEANUP_AFTER_MS = RATE_LIMIT_RETENTION_HOURS * 60 * 60 * 1000;

/**
 * Räknar ett försök för `key` och ger hur många sekunder det är kvar av
 * fönstret om gränsen är nådd, annars `null`.
 *
 * En enda SQL-sats räknar upp (eller börjar ett nytt fönster) atomiskt – två
 * samtidiga försök kan inte båda läsa ett gammalt värde och slinka igenom.
 * I ON CONFLICT … SET ser alla uttryck radens gamla värden.
 */
async function consume(
  key: string,
  rule: RateLimitRule,
): Promise<number | null> {
  const window = rule.windowSeconds;
  const [row] = await prisma.$queryRaw<{ count: number; retryAfter: number }[]>`
    INSERT INTO "ActionRateLimit" ("key", "count", "windowStart")
    VALUES (${key}, 1, now())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "ActionRateLimit"."windowStart" <= now() - make_interval(secs => ${window}::double precision)
        THEN 1
        ELSE "ActionRateLimit"."count" + 1
      END,
      "windowStart" = CASE
        WHEN "ActionRateLimit"."windowStart" <= now() - make_interval(secs => ${window}::double precision)
        THEN now()
        ELSE "ActionRateLimit"."windowStart"
      END
    RETURNING
      "count",
      EXTRACT(EPOCH FROM ("windowStart" + make_interval(secs => ${window}::double precision) - now()))::float8 AS "retryAfter"
  `;
  return row.count > rule.max ? Math.max(0, row.retryAfter) : null;
}

/** Tar bort räknare som är äldre än CLEANUP_AFTER_MS, i båda tabellerna. */
async function removeOldRows(): Promise<void> {
  const cutoff = Date.now() - CLEANUP_AFTER_MS;
  try {
    await prisma.$transaction([
      prisma.actionRateLimit.deleteMany({
        where: { windowStart: { lt: new Date(cutoff) } },
      }),
      prisma.rateLimit.deleteMany({
        where: { lastRequest: { lt: BigInt(cutoff) } },
      }),
    ]);
  } catch {
    console.error("Städning av rate limiting misslyckades");
  }
}

/**
 * Kontrollerar gränserna för ett formulär (per IP och per e-post). Ger ett
 * svenskt felmeddelande om någon gräns är nådd, annars `null`.
 *
 * Går databasen inte att nå släpps försöket igenom (better-auth misslyckas då
 * ändå) – men det loggas, utan IP eller e-post.
 */
export async function checkRateLimit(
  action: RateLimitedAction,
  { ip, email }: { ip: string | null; email?: string },
): Promise<string | null> {
  const limits = RATE_LIMITS[action];
  const checks: Promise<number | null>[] = [
    consume(rateLimitKey(action, "ip", ip, env.BETTER_AUTH_SECRET), limits.ip),
  ];
  if (limits.email && email) {
    checks.push(
      consume(
        rateLimitKey(action, "email", email, env.BETTER_AUTH_SECRET),
        limits.email,
      ),
    );
  }

  let retryAfter: number[];
  try {
    retryAfter = (await Promise.all(checks)).filter(
      (seconds): seconds is number => seconds !== null,
    );
  } catch {
    console.error(`Rate limiting för "${action}" gick inte att kontrollera`);
    return null;
  }

  // Ibland: ta bort gamla rader, efter svaret. Även better-auths tabell – den
  // har IP-adresser i klartext och rensas aldrig av better-auth själv.
  if (Math.random() < 0.01) {
    after(() => removeOldRows());
  }

  return retryAfter.length > 0
    ? tooManyAttemptsMessage(Math.max(...retryAfter))
    : null;
}
