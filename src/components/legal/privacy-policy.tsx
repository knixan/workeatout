import Link from "next/link";

import {
  FactCard,
  LegalPage,
  LegalSection,
} from "@/components/legal/legal-page";
import {
  PASSWORD_RESET_LINK_HOURS,
  VERIFICATION_LINK_HOURS,
} from "@/lib/rules/email-content";
import {
  INACTIVE_ACCOUNT_MONTHS,
  INACTIVE_ACCOUNT_WARNING_DAYS,
  RATE_LIMIT_RETENTION_HOURS,
  RESEND_EMAIL_RETENTION_DAYS,
  SESSION_EXPIRES_DAYS,
} from "@/lib/rules/retention";
import { ROUTES } from "@/lib/routes";
import { DATA_CONTROLLER, PRIVACY_UPDATED_AT } from "@/lib/schemas/legal";

// Integritetspolicyn (#36). Lagringstiderna kommer från konfigurationen
// (src/lib/rules/retention.ts m.fl.), så texten följer med när de ändras.
// Ny användardata, ny tredjepartstjänst eller ny kaka/lagring i webbläsaren
// → lägg till den här och uppdatera PRIVACY_UPDATED_AT.

const contactLink = (
  <a href={`mailto:${DATA_CONTROLLER.email}`}>{DATA_CONTROLLER.email}</a>
);

const CONTRACT = "Avtal (art. 6.1 b GDPR) – utan dem fungerar inte tjänsten.";
const EXPLICIT_CONSENT =
  "Ditt uttryckliga samtycke (art. 6.1 a och 9.2 a GDPR), som du ger i en egen ruta när du startar matdagboken.";
const LEGITIMATE_INTEREST_SECURITY =
  "Berättigat intresse (art. 6.1 f GDPR) – att skydda kontona och tjänsten mot intrång och missbruk.";

/** Det vi sparar om medlemmarna: vad, varför (rättslig grund) och hur länge. */
const PERSONAL_DATA = [
  {
    title: "Ditt konto",
    description:
      "Namn, e-postadress, lösenord (om du har ett) och när kontot skapades. Loggar du in med Google eller Facebook sparar vi också vilken tjänst det är, ett id för ditt konto där och när du lade till den.",
    facts: [
      {
        label: "Varför",
        value:
          "För att du ska kunna logga in och få mejl om ditt konto (bekräfta e-posten, glömt lösenord).",
      },
      { label: "Rättslig grund", value: CONTRACT },
      {
        label: "Hur länge",
        value: `Tills du raderar kontot. Har du inte loggat in på ${INACTIVE_ACCOUNT_MONTHS} månader raderar vi kontot – vi mejlar dig ${INACTIVE_ACCOUNT_WARNING_DAYS} dagar innan.`,
      },
    ],
    note: "Lösenordet sparas bara hashat – ingen, inte heller vi, kan läsa det. Från Google och Facebook sparar vi varken profilbild eller nycklar (tokens) till ditt konto där.",
  },
  {
    title: "Din veckomeny och inköpslista",
    description:
      "Hur många dagar du planerar för, vilken portionsstorlek du har valt, vilka recept du har valt till varje måltid och dina val i inköpslistan (plockad, har hemma, egen mängd och mängden när du bockade av en vara).",
    facts: [
      {
        label: "Varför",
        value:
          "Det är själva tjänsten: menyn och inköpslistan som räknas fram ur den.",
      },
      { label: "Rättslig grund", value: CONTRACT },
      {
        label: "Hur länge",
        value:
          "Tills du byter recept eller börjar om (då raderas valen i inköpslistan), och allt när du raderar kontot. Portionsstorleken ligger kvar tills du ändrar den eller raderar kontot. Vi sparar inga gamla menyer.",
      },
    ],
  },
  {
    title: "Ditt träningsschema",
    description:
      "Hur många dagar du planerar träning för och vad du har lagt in på varje dag: namnet, hur det mäts (set och repetitioner, tid eller sträcka), upplägget och en anteckning om du skriver en. Lägger du ett färdigt program i veckan sparas också passens rubriker.",
    facts: [
      {
        label: "Varför",
        value:
          "Det är själva tjänsten: ditt schema på Min vecka, som du kan ändra.",
      },
      { label: "Rättslig grund", value: CONTRACT },
      {
        label: "Hur länge",
        value:
          "Tills du ändrar eller tar bort ett moment, tömmer schemat, lägger ett annat program i veckan eller raderar kontot. Vi sparar inga gamla scheman.",
      },
    ],
  },
  {
    title: "Din matdagbok",
    description:
      "Om du startar matdagboken: när du gav ditt samtycke, ett eget dagsmål om du skriver in ett, och för varje sak du loggar vilken dag och måltid, vad det var, hur mycket, ungefär hur mycket kcal, protein, kolhydrater och fett det blev, och om det kom från veckomenyn, livsmedelsdatabasen, en streckkod, ett foto (AI-uppskattning) eller om du skrev in det själv.",
    facts: [
      {
        label: "Varför",
        value:
          "För att du ska kunna se vad du har ätit och ungefär hur mycket kcal det blev.",
      },
      { label: "Rättslig grund", value: EXPLICIT_CONSENT },
      {
        label: "Hur länge",
        value:
          "Tills du tar bort en post, stänger av matdagboken på Mitt konto (då raderas allt du har loggat direkt) eller raderar kontot.",
      },
    ],
    note: "När du skannar en streckkod används kameran bara i din telefon – bilden skickas aldrig någonstans, bara siffrorna i streckkoden.",
  },
  {
    title: "Foto med AI och din Gemini-nyckel",
    description:
      "Om du använder foto i matdagboken: din egen API-nyckel till Googles Gemini (krypterad, och vi visar bara de fyra sista tecknen), när du sparade och kontrollerade den, och när du gav ditt samtycke till att bilder skickas till Google. Bilden och beskrivningen sparar vi inte. De skickas till Google och glöms sedan av vår server.",
    facts: [
      {
        label: "Varför",
        value:
          "För att AI ska kunna uppskatta ungefär hur mycket kcal maten på bilden är.",
      },
      { label: "Rättslig grund", value: EXPLICIT_CONSENT },
      {
        label: "Hur länge",
        value:
          "Nyckeln tills du tar bort den eller raderar kontot. Samtycket tills du stänger av foto eller matdagboken. Bilden sparas inte alls.",
      },
    ],
    note: "Bilden kan visa mer än maten, till exempel ditt hem eller en person. Fota bara tallriken.",
  },
  {
    title: "Inloggningar",
    description:
      "För varje enhet du är inloggad på: när du loggade in, IP-adress och webbläsare (user agent).",
    facts: [
      {
        label: "Varför",
        value:
          "För att hålla dig inloggad och för att kunna logga ut alla dina enheter om du tappar bort en telefon.",
      },
      {
        label: "Rättslig grund",
        value: `${CONTRACT} IP-adressen: ${LEGITIMATE_INTEREST_SECURITY}`,
      },
      {
        label: "Hur länge",
        value: `Tills du loggar ut, eller ${SESSION_EXPIRES_DAYS} dagar efter att du senast använde appen.`,
      },
    ],
  },
  {
    title: "Länkar i mejl",
    description:
      "När du registrerar dig eller glömt lösenordet skapar vi en engångslänk som hör till ditt konto.",
    facts: [
      { label: "Varför", value: "För att bekräfta att e-postadressen är din." },
      { label: "Rättslig grund", value: CONTRACT },
      {
        label: "Hur länge",
        value: `Länken för att bekräfta e-posten gäller i ${VERIFICATION_LINK_HOURS} timme och länken för nytt lösenord i ${PASSWORD_RESET_LINK_HOURS} timme. Den slutar gälla när den har använts eller gått ut, och raderas med kontot.`,
      },
    ],
  },
  {
    title: "Skydd mot inloggningsförsök",
    description:
      "Vi räknar hur många gånger någon försöker logga in, registrera sig eller byta lösenord från samma IP-adress eller mot samma e-postadress. Räknaren sparar adressen hashad (omgjord så att den inte går att läsa). Anrop direkt till inloggningens API räknas per IP-adress i klartext.",
    facts: [
      {
        label: "Varför",
        value:
          "För att stoppa den som provar många lösenord eller fyller någons inkorg med mejl från oss.",
      },
      { label: "Rättslig grund", value: LEGITIMATE_INTEREST_SECURITY },
      {
        label: "Hur länge",
        value: `Räknarna tas bort efter ${RATE_LIMIT_RETENTION_HOURS} timmar.`,
      },
    ],
  },
] as const;

/** Tjänster som behandlar uppgifter åt oss (personuppgiftsbiträden). */
const PROCESSORS = [
  {
    name: "Vercel",
    role: "Driftar webbplatsen och servern som appen körs på.",
    data: "Allt som skickas mellan din webbläsare och appen, och din IP-adress i tekniska loggar som sparas en kort tid.",
    location: "Servern finns i EU. Vercel är ett amerikanskt företag.",
    transfer: "Vercel är certifierat enligt EU–US Data Privacy Framework.",
  },
  {
    name: "Neon",
    role: "Databasen där allt ovan sparas.",
    data: "Konto, veckomeny, portionsstorlek, inköpslistans val, träningsschemat, matdagboken, inloggningar och räknarna mot inloggningsförsök.",
    location: "Frankfurt, Tyskland (EU). Neon är ett amerikanskt företag.",
    transfer:
      "Datan lagras i EU. Om Neon behandlar den från USA gäller EU–US Data Privacy Framework.",
  },
  {
    name: "Resend",
    role: "Skickar mejlen från oss (bekräfta e-posten, glömt lösenord).",
    data: `Din e-postadress och mejlets ämne och innehåll. Resend sparar skickade mejl i ${RESEND_EMAIL_RETENTION_DAYS} dagar.`,
    location: "USA.",
    transfer:
      "EU–US Data Privacy Framework och EU:s standardavtalsklausuler, som ingår i Resends biträdesavtal.",
  },
  {
    name: "UploadThing",
    role: "Lagrar receptbilderna.",
    data: "Inga uppgifter om medlemmar. Bilderna visas via vår egen server, så din webbläsare kontaktar inte UploadThing.",
    location: "USA.",
    transfer: "Inga uppgifter om dig förs över.",
  },
] as const;

export function PrivacyPolicy() {
  return (
    <LegalPage
      title="Integritetspolicy"
      updatedAt={PRIVACY_UPDATED_AT}
      intro={
        <p>
          Här står vilka uppgifter vi sparar om dig, varför och hur länge – och
          hur du får ut eller raderar dem. Kort sagt: vi sparar bara det som
          behövs för att du ska kunna planera din meny, handla och – om du vill
          – föra matdagbok, vi säljer aldrig uppgifter och vi använder inga
          annonser eller analysverktyg.
        </p>
      }
      related={{ href: ROUTES.terms, label: "villkoren" }}
    >
      <LegalSection id="ansvarig" title="Vem ansvarar för dina uppgifter?">
        <p>
          {DATA_CONTROLLER.name} drivs just nu av en privatperson, inte av ett
          företag, och det är den personen som är personuppgiftsansvarig. GDPR
          gäller fullt ut ändå, och du har alla rättigheter som står här. Har du
          frågor eller vill använda dina rättigheter, mejla {contactLink}.
        </p>
      </LegalSection>

      <LegalSection id="uppgifter" title="Vad vi sparar och varför">
        <div className="flex flex-col gap-4">
          {PERSONAL_DATA.map((item) => (
            <FactCard key={item.title} title={item.title} facts={item.facts}>
              <p>{item.description}</p>
              {"note" in item && <p className="mt-1">{item.note}</p>}
            </FactCard>
          ))}
        </div>
        <p>
          Recepten, ingredienserna och träningsprogrammen är gemensamt innehåll
          och innehåller inga uppgifter om dig.
        </p>
      </LegalSection>

      <LegalSection id="halsodata" title="Hälsouppgifter">
        <p>
          Vi frågar inte efter kön, vikt, längd, sjukdomar eller allergier.
          Näringsvärdena i recepten är ungefärliga och räknas fram ur recepten –
          inte ur uppgifter om dig. Väljer du större portioner sparar vi bara
          nivån (till exempel ”Medium”), inte varför du valde den.
        </p>
        <p>
          Matdagboken – vad du har ätit och ett eget dagsmål om du skriver in
          ett – räknas som hälsouppgifter. Den är frivillig, och vi sparar
          ingenting i den förrän du har gett ditt uttryckliga samtycke (art. 9.2
          a GDPR) i en egen ruta. Du kan ta tillbaka samtycket när som helst
          genom att stänga av matdagboken på{" "}
          <Link href={ROUTES.account}>Mitt konto</Link>. Då raderas allt du har
          loggat direkt. Ändrar vi texten du samtyckt till frågar vi igen.
        </p>
        <p>
          Matdagboken visas bara för dig, skickas inte till några analysverktyg
          och skrivs aldrig ut i loggar.
        </p>
      </LegalSection>

      <LegalSection id="admin" title="Vem kan se dina uppgifter?">
        <p>
          Bara du ser din veckomeny, din portionsstorlek, din inköpslista, ditt
          träningsschema och din matdagbok. Den som administrerar Workeatout ser
          medlemmarnas namn, e-postadress, när kontot skapades, om e-posten är
          bekräftad och kontots roll – men inte menyer, portionsstorlekar,
          inköpslistor, träningsscheman, matdagböcker eller inloggningar.
        </p>
        <p>
          Vi skriver aldrig ut dina uppgifter i felloggar, och vi lämnar inte ut
          dem till någon annan än tjänsterna nedan, om vi inte måste enligt lag.
        </p>
      </LegalSection>

      <LegalSection id="tjanster" title="Tjänster vi använder">
        <p>
          De här företagen behandlar uppgifter åt oss (personuppgiftsbiträden)
          och får bara använda uppgifterna för att utföra tjänsten åt oss. Hur
          uppgifterna skyddas står under varje tjänst.
        </p>
        <div className="flex flex-col gap-4">
          {PROCESSORS.map((processor) => (
            <FactCard
              key={processor.name}
              title={processor.name}
              facts={[
                { label: "Uppgifter", value: processor.data },
                { label: "Var", value: processor.location },
                { label: "Överföring", value: processor.transfer },
              ]}
            >
              <p>{processor.role}</p>
            </FactCard>
          ))}
        </div>
        <p>
          När uppgifter förs över till USA skyddas de av EU–US Data Privacy
          Framework eller EU:s standardavtalsklausuler – avtal som
          EU-kommissionen har godkänt och som kräver samma skydd som inom EU.
        </p>
        <h3 className="font-heading text-base font-semibold">
          Logga in med Google eller Facebook
        </h3>
        <p>
          Väljer du att logga in med <strong>Google</strong> eller{" "}
          <strong>Facebook</strong> (Meta) skickas du till deras inloggning. Vi
          får då ditt namn, din e-postadress och ett id för ditt konto hos dem,
          och de får veta att du loggar in hos Workeatout. Vi skickar inget
          annat om dig till dem. Google och Meta är inte våra
          personuppgiftsbiträden: de ansvarar själva för det som händer hos dem,
          och deras egna integritetspolicyer gäller där. Båda kan behandla
          uppgifter utanför EU, bland annat i USA. Vill du inte det: bli medlem
          med e-post och lösenord i stället.
        </p>
        <h3 className="font-heading text-base font-semibold">
          Var näringsvärdena kommer ifrån
        </h3>
        <ul>
          <li>
            <strong>Google (Gemini API)</strong> – om du använder foto i
            matdagboken skickar vår server bilden och din beskrivning till
            Google med <em>din egen</em> API-nyckel. Det är ditt eget avtal med
            Google, så Googles villkor för din nyckel gäller: på Googles
            gratisnivå kan Google använda det du skickar för att förbättra sina
            tjänster, och personer hos Google kan läsa det. Med en betald nivå
            gör Google inte det. Google kan behandla uppgifterna utanför EU,
            bland annat i USA. Vi skickar inte ditt namn eller din e-post till
            Google.
          </li>
          <li>
            <strong>Livsmedelsverket</strong> – livsmedlen du kan söka bland
            kommer från Livsmedelsverkets livsmedelsdatabas (CC BY 4.0). Vi har
            en egen kopia, så Livsmedelsverket får inte veta något om dig eller
            vad du söker på.
          </li>
          <li>
            <strong>Open Food Facts</strong> – när du skannar eller skriver in
            en streckkod frågar vår server Open Food Facts (en öppen, ideell
            databas i Frankrike) om varan. Vi skickar bara streckkoden – aldrig
            vem du är, din IP-adress eller något annat om dig. Varan sparas hos
            oss, så att samma streckkod inte behöver slås upp igen. Open Food
            Facts är inte ett personuppgiftsbiträde, eftersom de inte får några
            uppgifter om dig.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="webblasaren" title="Kakor och lagring i webbläsaren">
        <p>
          Vi sparar två saker i din webbläsare, och båda behövs för det du själv
          väljer:
        </p>
        <ul>
          <li>
            <strong>Inloggningskakan</strong> – håller dig inloggad. Den kan
            inte läsas av andra sajter eller av JavaScript, och den försvinner
            när du loggar ut.
          </li>
          <li>
            <strong>Ljust eller mörkt läge</strong> – sparas i webbläsarens
            lokala lagring (localStorage) när du väljer det i menyn. Det skickas
            aldrig till oss.
          </li>
        </ul>
        <p>
          Vi använder inga kakor för statistik, spårning eller annonser. Därför
          frågar vi inte om samtycke till kakor.
        </p>
      </LegalSection>

      <LegalSection id="rattigheter" title="Dina rättigheter">
        <ul>
          <li>
            <strong>Radera kontot</strong> – på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Allt vi har sparat om
            dig raderas direkt: kontot, veckomenyn, portionsstorleken,
            inköpslistans val, träningsschemat, matdagboken och inloggningarna.
            Mejl som Resend redan skickat ligger kvar hos dem i högst{" "}
            {RESEND_EMAIL_RETENTION_DAYS} dagar.
          </li>
          <li>
            <strong>Rätta dina uppgifter</strong> – byt namn på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Vill du byta
            e-postadress, mejla {contactLink}.
          </li>
          <li>
            <strong>Få ut dina uppgifter</strong> (registerutdrag och
            dataportabilitet): välj <em>Ladda ner mina uppgifter</em> på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Du får en fil (JSON)
            med ditt konto, dina inloggningar, veckomenyn, portionsstorleken,
            inköpslistans val, träningsschemat och matdagboken, som går att läsa
            och flytta till en annan tjänst. Lösenordet finns inte med, eftersom
            vi bara har det hashat.
          </li>
          <li>
            <strong>Ta tillbaka ditt samtycke</strong> till matdagboken – stäng
            av den på <Link href={ROUTES.account}>Mitt konto</Link>. Allt du har
            loggat raderas direkt. Det påverkar inte det vi gjort med
            uppgifterna innan.
          </li>
          <li>
            <strong>Invända eller begränsa</strong> – du kan invända mot det vi
            gör med stöd av berättigat intresse, och be oss begränsa
            behandlingen medan vi utreder något.
          </li>
        </ul>
        <p>
          Vi svarar inom en månad. Är du inte nöjd med hur vi hanterar dina
          uppgifter kan du klaga hos{" "}
          <a href="https://www.imy.se" rel="noopener noreferrer">
            Integritetsskyddsmyndigheten (IMY)
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="andringar" title="Ändringar">
        <p>
          Ändrar vi något som spelar roll för dig – till exempel nya uppgifter
          eller en ny tjänst – uppdaterar vi den här sidan och mejlar dig innan
          ändringen börjar gälla.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
