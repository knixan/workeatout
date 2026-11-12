import Link from "next/link";

import { LegalPage, LegalSection } from "@/components/legal/legal-page";
import { INACTIVE_ACCOUNT_MONTHS } from "@/lib/rules/retention";
import { ROUTES } from "@/lib/routes";
import { DATA_CONTROLLER, TERMS_UPDATED_AT } from "@/lib/schemas/legal";

// Villkoren (#36). Godkänns med en obligatorisk bock vid registreringen
// (signUpSchema.acceptTerms, kontrolleras i server actionen signUp). Väsentlig
// ändring → uppdatera TERMS_UPDATED_AT och mejla medlemmarna innan den börjar
// gälla. Startas ett företag: byt avsnittet "Vem står bakom Workeatout?" och
// DATA_CONTROLLER i src/lib/schemas/legal.ts.

const linkClass = "font-medium text-primary underline underline-offset-4";

const contactLink = (
  <a href={`mailto:${DATA_CONTROLLER.email}`}>{DATA_CONTROLLER.email}</a>
);

const privacyLink = (
  <Link href={ROUTES.privacy} className={linkClass}>
    integritetspolicyn
  </Link>
);

export function TermsOfService() {
  return (
    <LegalPage
      title="Villkor"
      updatedAt={TERMS_UPDATED_AT}
      intro={
        <p>
          De här villkoren gäller när du använder Workeatout. För att bli medlem
          behöver du godkänna dem, och det gör du med en bock när du skapar
          kontot. Hur dina uppgifter hanteras står i {privacyLink}.
        </p>
      }
      related={{ href: ROUTES.privacy, label: "integritetspolicyn" }}
    >
      <LegalSection id="vem" title="Vem står bakom Workeatout?">
        <p>
          Workeatout drivs just nu av en <strong>privatperson</strong>, inte av
          ett företag. När det står &quot;vi&quot; i villkoren och
          integritetspolicyn är det den personen som menas.
        </p>
        <p>
          Att det är en privatperson gör inte reglerna lösare.
          Dataskyddsförordningen (GDPR) gäller fullt ut för dina uppgifter, och
          du har samma rättigheter som hos vilken tjänst som helst: att få veta
          vad som sparas om dig, få ut det, rätta det och radera det. Vi säljer
          aldrig uppgifter och visar inga annonser. Allt om det står i{" "}
          {privacyLink}.
        </p>
      </LegalSection>

      <LegalSection id="tjansten" title="Tjänsten">
        <p>
          Workeatout hjälper dig att planera vad du ska äta och träna. Som
          medlem väljer du recept till din meny och får en inköpslista och en
          sammanställning av näringsvärdena. Recepten och träningsprogrammen kan
          alla läsa utan konto.
        </p>
        <p>
          Appen är i en <strong>öppen beta</strong>. Den går att använda fullt
          ut, men den utvecklas fortfarande. Funktioner kan ändras, och det kan
          finnas fel. Hittar du något som inte fungerar får du gärna mejla{" "}
          {contactLink}.
        </p>
      </LegalSection>

      <LegalSection id="pris" title="Pris">
        <p>
          Just nu är Workeatout gratis att använda. Längre fram blir det en
          månadsavgift. Du får besked i god tid innan, och då väljer du själv om
          du vill fortsätta. Vi tar aldrig betalt utan att du aktivt har valt
          det.
        </p>
      </LegalSection>

      <LegalSection id="halsa" title="Inga medicinska råd">
        <ul>
          <li>
            Näringsvärdena (kcal, protein, kolhydrater, fett) är{" "}
            <strong>ungefärliga</strong>. De beror på exakt vilka varor du köper
            och hur du lagar maten.
          </li>
          <li>
            Recepten och träningsprogrammen är allmän inspiration, inte
            medicinska råd eller kostråd för just dig. Har du en sjukdom, är
            gravid eller är osäker på vad som passar dig: prata med vården
            först.
          </li>
          <li>
            Har du en allergi eller intolerans, kontrollera alltid
            ingredienserna och förpackningarna själv.
          </li>
          <li>Träna efter din egen förmåga och sluta om något gör ont.</li>
        </ul>
      </LegalSection>

      <LegalSection id="konto" title="Ditt konto">
        <ul>
          <li>Kontot är personligt, ett konto per person.</li>
          <li>
            Använd en e-postadress som är din, och håll lösenordet för dig
            själv. Tror du att någon annan kommer åt kontot, byt lösenord på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Då loggas alla andra
            enheter ut.
          </li>
          <li>
            Du kan radera kontot när du vill på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Allt som hör till
            kontot raderas då. Har du inte loggat in på{" "}
            {INACTIVE_ACCOUNT_MONTHS} månader raderar vi kontot, och vi mejlar
            dig innan.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="anvandning" title="Så får du använda tjänsten">
        <p>Du får inte:</p>
        <ul>
          <li>
            försöka ta dig in i andras konton eller i delar av tjänsten som inte
            är till för dig,
          </li>
          <li>
            belasta tjänsten med automatiska anrop eller på annat sätt störa
            den,
          </li>
          <li>
            kopiera recepten, texterna eller bilderna för att publicera eller
            sälja dem.
          </li>
        </ul>
        <p>
          Bryter du mot villkoren kan vi stänga av kontot. Om det inte är
          allvarligt säger vi till först.
        </p>
      </LegalSection>

      <LegalSection id="innehall" title="Recept, texter och bilder">
        <p>
          Recepten, texterna, bilderna och träningsprogrammen tillhör
          Workeatout. Du får gärna använda dem för egen del: laga maten, skriva
          ut inköpslistan och dela länkar till recepten.
        </p>
      </LegalSection>

      <LegalSection id="ansvar" title="Ansvar">
        <p>
          Vi gör vårt bästa för att tjänsten ska fungera och för att recepten
          ska stämma, men vi kan inte lova att den alltid är tillgänglig eller
          fri från fel. Vi kan ändra, lägga till och ta bort funktioner och
          recept. Ett recept som finns på din meny försvinner inte från den.
        </p>
        <p>
          Vi ansvarar inte för skador som beror på hur du använder recepten,
          näringsvärdena eller träningsprogrammen. Det begränsar inte de
          rättigheter du har enligt lag.
        </p>
      </LegalSection>

      <LegalSection id="andringar" title="Ändringar i villkoren">
        <p>
          Ändrar vi villkoren på ett sätt som spelar roll för dig, till exempel
          när månadsavgiften införs eller om ett företag tar över tjänsten,
          mejlar vi dig innan ändringen börjar gälla. Vill du inte godta de nya
          villkoren kan du radera kontot.
        </p>
      </LegalSection>

      <LegalSection id="tvist" title="Lag och tvister">
        <p>
          Svensk lag gäller. Är du missnöjd med något, hör av dig, så försöker
          vi lösa det tillsammans.
        </p>
      </LegalSection>

      <LegalSection id="kontakt" title="Kontakt">
        <p>
          {DATA_CONTROLLER.name} (privatperson), {contactLink}
        </p>
      </LegalSection>
    </LegalPage>
  );
}
