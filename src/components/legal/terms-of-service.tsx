import Link from "next/link";

import { LegalPage, LegalSection } from "@/components/legal/legal-page";
import { INACTIVE_ACCOUNT_MONTHS } from "@/lib/rules/retention";
import { ROUTES } from "@/lib/routes";
import { DATA_CONTROLLER, TERMS_UPDATED_AT } from "@/lib/schemas/legal";

// Villkoren (#36). Godkänns med en obligatorisk bock vid registreringen
// (signUpSchema.acceptTerms). Väsentlig ändring → uppdatera TERMS_UPDATED_AT
// och mejla medlemmarna innan den börjar gälla.

const contactLink = (
  <a href={`mailto:${DATA_CONTROLLER.email}`}>{DATA_CONTROLLER.email}</a>
);

export function TermsOfService() {
  return (
    <LegalPage
      title="Villkor"
      updatedAt={TERMS_UPDATED_AT}
      intro={
        <p>
          De här villkoren gäller när du använder Workeatout. Du godkänner dem
          när du blir medlem. Hur vi hanterar dina uppgifter står i{" "}
          <Link
            href={ROUTES.privacy}
            className="font-medium text-primary underline underline-offset-4"
          >
            integritetspolicyn
          </Link>
          .
        </p>
      }
      related={{ href: ROUTES.privacy, label: "integritetspolicyn" }}
    >
      <LegalSection id="tjansten" title="Tjänsten">
        <p>
          Workeatout hjälper dig att planera vad du ska äta och träna. Som
          medlem väljer du recept till din meny och får en inköpslista och en
          sammanställning av näringsvärdena. Recepten och träningsprogrammen kan
          alla läsa utan konto.
        </p>
        <p>
          Det kostar ingenting att vara medlem just nu. Inför vi avgifter får du
          veta det i god tid innan, och du väljer själv om du vill fortsätta.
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
            gravid eller är osäker på vad som passar dig – prata med vården
            först.
          </li>
          <li>
            Har du en allergi eller intolerans – kontrollera alltid
            ingredienserna och förpackningarna själv.
          </li>
          <li>Träna efter din egen förmåga och sluta om något gör ont.</li>
        </ul>
      </LegalSection>

      <LegalSection id="konto" title="Ditt konto">
        <ul>
          <li>Kontot är personligt – ett konto per person.</li>
          <li>
            Använd en e-postadress som är din, och håll lösenordet för dig
            själv. Tror du att någon annan kommer åt kontot – byt lösenord på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>, så loggas alla andra
            enheter ut.
          </li>
          <li>
            Du kan radera kontot när du vill på{" "}
            <Link href={ROUTES.account}>Mitt konto</Link>. Har du inte loggat in
            på {INACTIVE_ACCOUNT_MONTHS} månader raderar vi kontot – vi mejlar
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
          Workeatout. Du får gärna använda dem för egen del – laga maten, skriva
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
          näringsvärdena eller träningsprogrammen. Det begränsar inte dina
          rättigheter enligt konsumentlagstiftningen.
        </p>
      </LegalSection>

      <LegalSection id="andringar" title="Ändringar i villkoren">
        <p>
          Ändrar vi villkoren på ett sätt som spelar roll för dig mejlar vi dig
          innan ändringen börjar gälla. Vill du inte godta de nya villkoren kan
          du radera kontot.
        </p>
      </LegalSection>

      <LegalSection id="tvist" title="Lag och tvister">
        <p>
          Svensk lag gäller. Kontakta oss först om du är missnöjd – vi vill
          hellre lösa det tillsammans. Som konsument kan du också vända dig till{" "}
          <a href="https://www.arn.se" rel="noopener noreferrer">
            Allmänna reklamationsnämnden (ARN)
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection id="kontakt" title="Kontakt">
        <p>
          {DATA_CONTROLLER.name}, {contactLink}
        </p>
      </LegalSection>
    </LegalPage>
  );
}
