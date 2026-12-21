// Rate limiting: gränser, klientens IP och nycklar. Rena funktioner – räknaren
// mot databasen ligger i src/lib/services/rate-limit.ts.
//
// Två slags gränser per formulär:
// - per IP: stoppar att en dator provar många lösenord eller adresser,
// - per e-post: stoppar att någon (från många IP) provar lösenord mot ett
//   konto eller fyller någons inkorg med våra mejl.
// Gränsen per e-post gäller oavsett om adressen har ett konto, så den
// avslöjar inget om vilka som är medlemmar.
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export type RateLimitRule = {
  /** Antal försök som tillåts i fönstret. */
  max: number;
  /** Fönstrets längd i sekunder. */
  windowSeconds: number;
};

export type RateLimitedAction =
  | "sign-in"
  | "sign-up"
  | "social-sign-in"
  | "forgot-password"
  | "resend-verification"
  | "reset-password"
  | "change-password"
  | "delete-account"
  | "barcode-lookup"
  | "gemini-key"
  | "food-photo";

const MINUTE = 60;

export const RATE_LIMITS: Record<
  RateLimitedAction,
  { ip: RateLimitRule; email?: RateLimitRule }
> = {
  "sign-in": {
    // Flera kan dela IP (mobilnät, kontor) – generöst per IP, strängare per konto.
    ip: { max: 20, windowSeconds: 15 * MINUTE },
    email: { max: 10, windowSeconds: 15 * MINUTE },
  },
  "sign-up": {
    ip: { max: 5, windowSeconds: 60 * MINUTE },
    // Varje registrering skickar ett mejl till adressen.
    email: { max: 3, windowSeconds: 60 * MINUTE },
  },
  // "Fortsätt med Google/Facebook" (#89): lösenordet prövas hos tjänsten,
  // inte hos oss. Gränsen stoppar bara den som skriptar starten av flödet.
  "social-sign-in": {
    ip: { max: 20, windowSeconds: 15 * MINUTE },
  },
  "forgot-password": {
    ip: { max: 5, windowSeconds: 15 * MINUTE },
    email: { max: 3, windowSeconds: 60 * MINUTE },
  },
  "resend-verification": {
    ip: { max: 5, windowSeconds: 15 * MINUTE },
    email: { max: 3, windowSeconds: 60 * MINUTE },
  },
  "reset-password": {
    // Token i länken går inte att gissa – gränsen stoppar bara massförsök.
    ip: { max: 10, windowSeconds: 15 * MINUTE },
  },
  // /konto: båda kräver det nuvarande lösenordet. Den som kommer åt en inloggad
  // telefon ska inte kunna gissa sig fram till det. E-posten tas från sessionen.
  "change-password": {
    ip: { max: 10, windowSeconds: 15 * MINUTE },
    email: { max: 5, windowSeconds: 15 * MINUTE },
  },
  "delete-account": {
    ip: { max: 10, windowSeconds: 15 * MINUTE },
    email: { max: 5, windowSeconds: 15 * MINUTE },
  },
  // Matdagboken (#60): varje uppslag kan gå till Open Food Facts. Den som
  // skannar en hel kasse hinner inte nå gränsen – den som skriptar gör det.
  "barcode-lookup": {
    ip: { max: 120, windowSeconds: 15 * MINUTE },
    email: { max: 60, windowSeconds: 15 * MINUTE },
  },
  // Foto (#61): varje sparad nyckel kontrolleras mot Google. Stoppar den som
  // använder formuläret för att pröva stulna nycklar.
  "gemini-key": {
    ip: { max: 20, windowSeconds: 60 * MINUTE },
    email: { max: 10, windowSeconds: 60 * MINUTE },
  },
  // Foto (#61): anropen kostar på användarens egen nyckel, men går via vår
  // server med upp till 900 kB per bild. Ett par måltider om dagen ryms gott.
  "food-photo": {
    ip: { max: 60, windowSeconds: 60 * MINUTE },
    email: { max: 30, windowSeconds: 60 * MINUTE },
  },
};

/**
 * Klientens IP från `x-forwarded-for`, normaliserad för rate limiting, eller
 * `null` om den inte går att lita på. Vercel skriver över headern med en enda
 * adress (klientens). Står det flera har någon annan lagt till dem – då kan
 * vänstra värdet vara påhittat, och vi använder ingen av dem.
 *
 * IPv6 räknas per /64-nät: en uppkoppling får oftast ett helt /64, och annars
 * kan man byta adress för varje försök.
 */
export function clientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) {
    return null;
  }
  const values = forwardedFor.split(",").map((value) => value.trim());
  if (values.length !== 1) {
    return null;
  }
  const ip = values[0].toLowerCase();

  const version = isIP(ip);
  if (version === 4) {
    return ip;
  }
  if (version !== 6) {
    return null;
  }

  const hextets = expandIpv6(ip);
  // IPv4 inbäddad som IPv6 (::ffff:192.0.2.1) är samma klient som 192.0.2.1.
  if (hextets.slice(0, 5).every((h) => h === 0) && hextets[5] === 0xffff) {
    return [
      hextets[6] >> 8,
      hextets[6] & 255,
      hextets[7] >> 8,
      hextets[7] & 255,
    ].join(".");
  }
  return `${hextets
    .slice(0, 4)
    .map((h) => h.toString(16))
    .join(":")}::/64`;
}

/** En giltig IPv6-adress som åtta tal (0–65535). Hanterar "::" och inbäddad IPv4. */
function expandIpv6(ip: string): number[] {
  const toHextets = (part: string): number[] => {
    if (part === "") {
      return [];
    }
    return part.split(":").flatMap((group) => {
      if (group.includes(".")) {
        const [a, b, c, d] = group.split(".").map(Number);
        return [(a << 8) | b, (c << 8) | d];
      }
      return [parseInt(group, 16)];
    });
  };

  const [head, tail] = ip.split("::");
  const start = toHextets(head);
  if (tail === undefined) {
    return start;
  }
  const end = toHextets(tail);
  return [...start, ...Array(8 - start.length - end.length).fill(0), ...end];
}

/**
 * Nyckeln i databasen, t.ex. "sign-in:email:3q2+7w…". Värdet (IP eller e-post)
 * hashas med appens hemlighet, så att tabellen inte innehåller personuppgifter.
 * Utan IP delar alla en gemensam räknare per formulär.
 */
export function rateLimitKey(
  action: RateLimitedAction,
  kind: "ip" | "email",
  value: string | null,
  secret: string,
): string {
  const hash = createHmac("sha256", secret)
    .update(value ?? "okand")
    .digest("base64url")
    .slice(0, 32);
  return `${action}:${kind}:${hash}`;
}

/** "För många försök. Vänta 5 minuter och försök igen." Alltid minst en minut. */
export function tooManyAttemptsMessage(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / MINUTE));
  const time = minutes === 1 ? "en minut" : `${minutes} minuter`;
  return `För många försök. Vänta ${time} och försök igen.`;
}
