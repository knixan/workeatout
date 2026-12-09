# Tydligare sidfot

Sidfoten i skärmbilden får tydligare grupper och en layout som ryms på smala telefoner.

- `site-footer.tsx` samlar logotyp och appknapp, kontaktuppgifter och juridiska länkar i en responsiv layout.
- Copyright och designkredit visas på en egen rad under en avdelare.

Läge: steg 4 av 6 pågår. Appen provades 2026-12-09. Nästa: användaren provar sidfoten.

## Avgränsning och verifiering

- Designen gäller komponenten som visas i bilden. Appknappen behåller sin länk och sitt befintliga beteende i installerat läge. Sidfoten reserverar plats för mobilens fasta meny och enhetens safe area.
- Befintliga länkar, kontaktuppgifter och logotyp följer med. Använd temats färger och behåll tydligt fokus och stora tryckytor.
- Ändringen gäller presentation. Databas, sparad data, session, behörigheter och personuppgiftshantering berörs inte. Inga nya affärsregler eller regeltester.
- Kör formatkontroll, typkontroll, lint och tester. Prova sidfoten i browsern i ljust och mörkt läge vid 320 px, 390 px och på dator. Kontrollera länkar, fokus och eventuell överlappning med mobilmenyn.

## Resultat

- Formatkontroll, typkontroll, lint och 1 027 tester gick igenom.
- Sidfoten ryms och håller avstånd till mobilmenyn i alla sex testade lägen. Övre gästnavbarens tidigare breddproblem kvarstår vid 320 px.
- Länkarna till appen, integritetspolicyn och villkoren provades. Tangentbordsfokus syntes och appknappen doldes i simulerat installerat läge. Konsolen rapporterade inga fel eller varningar.
- Granskningen gjordes utloggad i Chrome. Inloggade lägen och installation på fysisk telefon provades inte.
