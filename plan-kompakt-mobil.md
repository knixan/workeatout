# Kompaktare mobilvyer

På mobilen ska man se mer av veckomenyn, recepten och programmet innan man behöver scrolla.

- **Min vecka, Kost:** `week-overview.tsx`, `week-day.tsx` och berörda kontroller. Gruppera dagantal, portionslänk och daggenvägar. Minska luft i måltidsraderna och behåll stora tryckytor för att byta, ta bort och logga.
- **Recept:** `recipes-overview.tsx`, `recipe-search-list.tsx`, `meal-filter.tsx` och guiderna. Visa sökfältet direkt efter sidhuvudet eller det flödesspecifika meddelandet, följt av kategorierna. Visa Beta och Receptguide på samma rad i normalläget. Samla användnings- och energiguiden under Receptguide. Minska avståndet mellan receptkorten.
- **Träningsprogram:** `training-overview.tsx`, `training-filter.tsx` och `training-day-card.tsx`. Samla Beta och guiden på samma rad. Visa alla alternativ i två grupper, använd det befintliga gymfotot som miniatyr och visa passen som infällbara rader.
- **Avgränsning:** under `sm` (640 px). Datorlayout, sidornas funktioner, gemensam navigering och Min vecka-fliken Träning ligger utanför ändringen.

Läge: steg 3 av 6 klart. Användaren godkände utseendet i steg 4 den 2026-12-09. Se kvarstående verifiering nedan. Nästa granskning startas av användaren med $granska-mot-planen.

## Risker och avvägningar

- Veckomenyn kan ha 1–7 dagar och tomma, fyllda eller avpublicerade måltider. Behåll daglänkarna, väljaren, bekräftelsen vid minskat dagantal och alla befintliga åtgärder. Låt titlar och etiketter brytas i stället för att kapa text. Ändra bara layouten i laddningsvyn om den annars skulle hoppa tydligt.
- Recepten hämtas utifrån måltidsfiltret, och sökordet filtrerar sedan de hämtade recepten. Behåll samma söktillstånd och URL-beteende. Behåll medlemsinformationen för gäster och dag/måltid samt dialoglänkar när man kommit från Min vecka. Guiderna visas fortfarande bara i rätt flöde. Låt en öppnad guide använda hela bredden och behåll befintlig guide- och betatext.
- Träningsform och dagantal har delbara länkar som måste fungera oberoende av varandra. Visa långa namn på två rader. Behåll fokusbeskrivning, veckorytm, passinnehåll och befintliga knappar för medlemmar och gäster.
- Vid 320 px får filter bli högre eller ta en extra rad om det behövs. Behåll alla alternativ synliga, läsbar text, synligt tangentbordsfokus och tryckytor omkring 44 px.

## Data, behörighet och kontroller

- Sparade menyer, avbockningar, recept och konton påverkas inte. Inga ändringar i schema, session, ägarskap, admin eller hantering av personuppgifter. Inga nya affärsregler och därför inga nya regeltester.
- Kör `pnpm format:check`, `pnpm typecheck`, `pnpm lint` och `pnpm test`. Prova de tre sidorna i ljus/mörker, 390 px, 320 px och dator. Klicka daglänkar, sök/filter, guider och pass. Kontrollera gäst- och medlemslägen där testkonto finns, samt DOM-bredd, fokus, konsol och skärmbilder.
- Uppgiften har inget angivet kanban-kort.

## Resultat från appgranskningen

- Recept och Träningsprogram provades vid 320, 390 och 1280 px i båda teman. Själva sidinnehållet ryms vid alla tre bredder. Vid 320 px går den gemensamma gästnavbarens innehåll till 349 px, även på startsidan.
- Måltidsfilter, receptens sökning och tomma sökträffar, guiderna, programfiltren och att fälla ut ett pass provades. Receptbilder kunde hämtas med nätverksåtkomst, men devservern gav återkommande 500 vid öppning av en receptdetalj.
- Utloggad åtkomst till Min vecka skickar vidare till inloggningen. Fylld och tom veckomeny, medlemsknappar och ändring av sparade val behöver provas med ett testkonto.
