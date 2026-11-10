// Körs en gång när en Next-server startar, innan den tar emot anrop.
// env.ts importeras här så att saknade eller felaktiga miljövariabler stoppar
// servern direkt med ett tydligt fel – i stället för vid första sidan som
// råkar behöva dem.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
  }
}
