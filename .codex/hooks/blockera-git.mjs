import { readFileSync } from "node:fs";

let command;
try {
  ({ command } = JSON.parse(readFileSync(0, "utf8")).tool_input);
} catch {
  process.exit(0);
}
if (typeof command !== "string") process.exit(0);

// Täcker direkta Git-anrop, inklusive PowerShell, flaggor och sammansatta kommandon.
const gitWrite =
  /(?:^|[\n;&|(])\s*(?:&\s*)?(?:git(?:\.exe)?|"(?:[^"\r\n]*[/\\])?git(?:\.exe)?"|'(?:[^'\r\n]*[/\\])?git(?:\.exe)?')(?:[ \t]+-[^\s;&|]+(?:[ \t]+(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s;&|]+))?)*[ \t]+(?:commit|push)(?=$|[\s;&|)"'])/i;

if (gitWrite.test(command)) {
  console.error(
    "Stoppat: agenter får inte committa eller pusha i det här repot. Skriv ett commit-meddelande till användaren, som committar själv.",
  );
  process.exitCode = 2;
}
