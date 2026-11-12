import { accountExportFileName } from "@/lib/rules/account-export";
import { getAccountExport } from "@/lib/services/account-export";
import { getSession } from "@/lib/session";

// "Ladda ner mina uppgifter" (#43): en JSON-fil med allt vi har sparat om den
// inloggade användaren. Id:t kommer bara från sessionen – det finns ingen
// parameter att byta ut mot någon annans. proxy.ts omdirigerar bara; den
// riktiga kontrollen är här.

export async function GET() {
  const session = await getSession();
  if (!session) {
    return new Response("Du behöver logga in.", { status: 401 });
  }

  const exportedAt = new Date();
  const data = await getAccountExport(session.user.id, exportedAt);
  if (!data) {
    return new Response("Kontot finns inte.", { status: 404 });
  }

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${accountExportFileName(exportedAt)}"`,
      // Personliga uppgifter: får inte sparas i någon cache på vägen.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
