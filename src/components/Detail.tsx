import type { Zavod } from "../types";
import { datumCele, datumSlovy, dniDo, nezlomit } from "../ui";
import { useTexty, type Texty } from "../i18n";
import { PRIHLASKY_ZAPNUTE, dnesniDatum, jeBudouci } from "../prihlasky";
import { ObrazTras } from "./ObrazTras";
import { Vlajka } from "./Vlajka";

/* Detail závodu. Vedle seznamu (samostatne) má i nadpis s termínem a místem;
   na užších displejích se otevírá přímo pod řádkem, kde už tohle všechno je. */

export function Detail({ zavod, samostatne }: { zavod: Zavod; samostatne: boolean }) {
  const t = useTexty();
  const dnes = dnesniDatum();
  // uzávěrka se ukazuje, jen dokud ještě neuplynula
  const uzaverka =
    zavod.registrationDeadline && zavod.registrationDeadline >= dnes
      ? zavod.registrationDeadline
      : null;

  return (
    <div className={"detail" + (samostatne ? " detail--sloupec" : "")}>
      <ObrazTras trasy={zavod.trasy} />

      {samostatne && <DetailNadpis zavod={zavod} />}

      <dl className="udaje">
        <div>
          <dt>{t.startovne}</dt>
          <dd>{zavod.startovne ? <Startovne text={zavod.startovne} t={t} /> : t.nedoplneno}</dd>
        </div>
        {uzaverka && (
          <div>
            <dt>{t.uzaverkaPrihlasek}</dt>
            <dd>{datumSlovy(uzaverka)}</dd>
          </div>
        )}
        <div>
          <dt>{t.silnice}</dt>
          <dd>
            {zavod.uzavirky === "plna" && <span className="zakaz" aria-hidden="true" />}
            {t.uzavirky[zavod.uzavirky]}
          </dd>
        </div>
      </dl>

      <div className="detail-akce">
        {zavod.web ? (
          <a className="tlacitko" href={zavod.web} target="_blank" rel="noopener noreferrer">
            {t.webZavodu}
          </a>
        ) : (
          <span>{t.odkazNedoplnen}</span>
        )}
        {PRIHLASKY_ZAPNUTE && jeBudouci(zavod, dnes) && (
          <a className="tlacitko tlacitko--obrys" href={`#mitfahren/${zavod.id}`}>
            {t.kdoJede}
          </a>
        )}
      </div>

      <p className="detail-zdroj">
        {t.zdroj} {nezlomit(zavod.zdroj)}
      </p>
    </div>
  );
}

/** Název, termín a místo nad detailem ve sloupci (i na stránce přihlášek). */
export function DetailNadpis({ zavod }: { zavod: Zavod }) {
  const t = useTexty();
  const dnes = dnesniDatum();
  const mesic = zavod.odhadMesic;
  return (
    <div className="detail-nadpis" aria-live="polite">
      <h2>{zavod.nazev}</h2>
      <p>
        {zavod.datum ? (
          <>
            <strong>{datumCele(zavod.datum, t.htmlLang)}</strong>
            {zavod.datum >= dnes && `, ${t.zaDni(dniDo(zavod.datum, dnes))}`}
          </>
        ) : (
          <strong>
            {mesic && `${t.mesice[Number(mesic.slice(5)) - 1]} ${mesic.slice(0, 4)}`}
          </strong>
        )}
      </p>
      <p>
        <Vlajka zeme={zavod.zeme} />
        {zavod.misto}, {zavod.region}
      </p>
      {zavod.serie && <p className="tlumene">{zavod.serie}</p>}
      <Poznamky zavod={zavod} vDetailu />
    </div>
  );
}

/** Co je na závodě zvláštní, celými slovy: časovka, uzavřené silnice,
    nepotvrzený termín, už se jelo. V řádku stojí „Termin offen" místo data
    a v detailu mají silnice vlastní údaj, proto se tam neopakují. */
export function Poznamky({ zavod, vDetailu = false }: { zavod: Zavod; vDetailu?: boolean }) {
  const t = useTexty();
  const probehlo = !jeBudouci(zavod, dnesniDatum());
  const poznamky = [
    probehlo && t.probehlo,
    vDetailu && !probehlo && zavod.datum === null && t.bezTerminu,
    !probehlo && zavod.datum !== null && zavod.overeno === "check" && t.terminKOvereni,
    zavod.format === "time-trial" && t.casovka,
  ].filter((p): p is string => typeof p === "string");
  const uzavreno = !vDetailu && zavod.uzavirky === "plna";
  if (poznamky.length === 0 && !uzavreno) return null;
  return (
    <p className="poznamky">
      {poznamky.map((p) => (
        <span key={p}>{p}</span>
      ))}
      {uzavreno && (
        <span>
          <span className="zakaz" aria-hidden="true" />
          {t.uzavreno}
        </span>
      )}
    </p>
  );
}

/** Volný text startovného po řádcích: v datech oddělují údaje „ · "
    a cenové stupně „ → ". */
function Startovne({ text, t }: { text: string; t: Texty }) {
  const radky = nezlomit(text)
    .split(" · ")
    .flatMap((cast) => cast.split(" → ").map((r, i) => (i === 0 ? r : `${t.potom} ${r}`)));
  return radky.map((r) => (
    <span key={r} className="startovne-radek">
      {r}
    </span>
  ));
}
