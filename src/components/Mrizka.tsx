import type { Zavod } from "../types";
import { cislo, nejdelsiTrasa } from "../ui";
import { useTexty } from "../i18n";
import { dnesniDatum, jeBudouci } from "../prihlasky";
import { HoryTras } from "./HoryTras";

/* Měsíc jako kalendář. Jezdí se o víkendech, proto jsou sobota a neděle
   široké a všední dny jen úzké sloupce s číslem. Kdyby se někde jelo ve
   všední den, dostane jeho sloupec v tom měsíci taky plnou šířku. */

const VIKEND = [5, 6]; // pondělí = 0

/** Dlouhá složenina se smí v úzkém sloupci zalomit („Dolomitenrad-rundfahrt"). */
const zalomitelny = (nazev: string) => nazev.replace(/(\p{L}{8,})(rundfahrt)/u, "$1\u00ad$2");

interface Props {
  zavody: Zavod[];
  mesic: string; // 'YYYY-MM'
  vybrany: string | null;
  naKlik: (id: string, klik: { detail: number }) => void;
}

export function Mrizka({ zavody, mesic, vybrany, naKlik }: Props) {
  const t = useTexty();
  const [rok, cisloMesice] = mesic.split("-").map(Number);
  const denTydne = (den: number) => (new Date(rok, cisloMesice - 1, den).getDay() + 6) % 7;
  const pocetDni = new Date(rok, cisloMesice, 0).getDate();
  const dny = Array.from({ length: pocetDni }, (_, i) => i + 1);
  const sTerminem = zavody.filter((z) => z.datum !== null);
  const bezTerminu = zavody.filter((z) => z.datum === null);
  const siroke = new Set([...VIKEND, ...sTerminem.map((z) => denTydne(Number(z.datum!.slice(8))))]);

  return (
    <div>
      <div
        className="mrizka"
        style={{
          gridTemplateColumns: [0, 1, 2, 3, 4, 5, 6]
            .map((d) => (siroke.has(d) ? "minmax(0, 1fr)" : "var(--vsedni-den)"))
            .join(" "),
        }}
      >
        {[1, 2, 3, 4, 5, 6, 0].map((den, i) => (
          <span key={den} className="mrizka-hlava" style={{ gridColumn: i + 1 }}>
            {/* úzké sloupce na mobilu unesou dvě písmena („lun" → „lu") */}
            {t.dnyZkratky[den].slice(0, 2)}
            <span className="dlouze">{t.dnyZkratky[den].slice(2)}</span>
          </span>
        ))}
        {dny.map((den) => {
          const dnesni = sTerminem.filter((z) => Number(z.datum!.slice(8)) === den);
          return (
            <div
              key={den}
              className={"mrizka-den" + (dnesni.length ? " mrizka-den--zavod" : "")}
              style={{ gridColumn: denTydne(den) + 1 }}
            >
              <span className="mrizka-cislo">{den}</span>
              {dnesni.map((z) => (
                <ZavodVMrizce
                  key={z.id}
                  zavod={z}
                  vybrany={vybrany === z.id}
                  naKlik={(klik) => naKlik(z.id, klik)}
                />
              ))}
            </div>
          );
        })}
      </div>
      {bezTerminu.length > 0 && (
        <div className="mrizka-bez-terminu">
          <span>{t.bezTerminu}</span>
          {bezTerminu.map((z) => (
            <ZavodVMrizce
              key={z.id}
              zavod={z}
              vybrany={vybrany === z.id}
              naKlik={(klik) => naKlik(z.id, klik)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ZavodVMrizce({
  zavod,
  vybrany,
  naKlik,
}: {
  zavod: Zavod;
  vybrany: boolean;
  naKlik: (klik: { detail: number }) => void;
}) {
  const t = useTexty();
  const nejdelsi = nejdelsiTrasa(zavod);
  const probehlo = !jeBudouci(zavod, dnesniDatum());
  const nejiste = !probehlo && zavod.datum !== null && zavod.overeno === "check";
  return (
    <button
      className={
        "mrizka-zavod" +
        (vybrany ? " mrizka-zavod--vybrany" : "") +
        (probehlo ? " mrizka-zavod--probehlo" : "")
      }
      aria-current={vybrany ? "true" : undefined}
      onClick={naKlik}
    >
      <HoryTras trasy={zavod.trasy} />
      <span className="mrizka-nazev">{zalomitelny(zavod.nazev)}</span>
      <span className="mrizka-cisla">
        {nejdelsi && `${cislo(nejdelsi.km)}\u00a0km`}
        {nejdelsi && nejdelsi.hm !== null && `, ${nejdelsi.hm}\u00a0${t.jednotkaHm}`}
        {nejiste && <span className="mrizka-nejiste">{t.terminKOvereni}</span>}
      </span>
    </button>
  );
}
