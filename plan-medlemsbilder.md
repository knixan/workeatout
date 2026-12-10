# Bilder i medlemssidornas sidhuvuden

- Lägg de fyra godkända motiven till höger om rubriken i Min vecka (Kost och Träning), Matdagbok och Inköpslista.
- Optimera bilderna som transparenta WebP-filer i `public/medlem/`.
- Dela layouten i `member-page-header.tsx` och reservera samma bildyta i laddningsvyerna.
- Behåll de befintliga åtgärderna. Låt dem ligga på en egen rad på smala skärmar.

Läge: steg 3 av 6 klart. Steg 4 påbörjat. Medlemsvyerna behöver provas inloggat och godkännas.

- Kontrollera bildyta, tema, tangentbordsfokus och överflöde vid 320 px. Prova vyerna i appen och kör formatkontroll, typkontroll, lint, tester och bygge.
- Ändringen innehåller ingen ny affärslogik, migrering eller användardata. Menyer, avbockningar, recept, konton, samtycke, ägarskap och sessioner berörs inte.
- Uppgiften har inget angivet kanban-kort.

## Resultat

- Formatkontroll, typkontroll, lint, 1 027 tester och produktionsbygge passerade.
- Sidhuvudena kördes med appens stilar och tillgångar i Chrome vid 320, 390 och 1280 px i båda teman. Skärmbilderna öppnades. Alla bilder laddades och rubrikerna och bildytorna överlappade inte. Inget horisontellt överflöde eller konsolfel uppstod i den fristående kontrollen.
- Utloggad åtkomst till medlemssidorna leder till inloggningen. Fulla medlemsvyer med sparade data provades inte eftersom inget testkonto fanns tillgängligt.
