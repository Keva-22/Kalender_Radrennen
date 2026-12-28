import type { ReactNode } from "react";
import type { Zavod } from "../types";
import { cislo, nejdelsiTrasa, profilZavodu } from "../ui";
import { useTexty } from "../i18n";
import { dnesniDatum, jeBudouci } from "../prihlasky";
import { Poznamky } from "./Detail";
import { HoryTras } from "./HoryTras";
import { Vlajka } from "./Vlajka";

/* Řádek seznamu. Na širokém displeji vybírá závod do sloupce vedle, na užším
   pod sebou otevře detail (children). */

interface Props {
  zavod: Zavod;
  /** Datum se píše jen u prvního závodu dne, u dalších ho slyší čtečka. */
  sDatem: boolean;
  vybrany: boolean;
  siroky: boolean;
  naKlik: (klik: { detail: number }) => void;
  children?: ReactNode;
}

export function Radek({ zavod, sDatem, vybrany, siroky, naKlik, children }: Props) {
  const t = useTexty();
  const profil = profilZavodu(zavod);
  // čísla vždy z nejdelší trasy; hory ukazují všechny
  const nejdelsi = nejdelsiTrasa(zavod);
  const kratsi = [...new Set(zavod.trasy.map((tr) => tr.km))]
    .filter((km): km is number => km !== null && km !== nejdelsi?.km)
    .sort((a, b) => a - b)
    .map(cislo);

  return (
    <li
      className={
        "radek" +
        (vybrany ? " radek--vybrany" : "") +
        (jeBudouci(zavod, dnesniDatum()) ? "" : " radek--probehlo")
      }
      id={`zavod-${zavod.id}`}
    >
      <button
        className="radek-tlacitko"
        onClick={naKlik}
        aria-expanded={siroky ? undefined : vybrany}
        aria-current={siroky && vybrany ? "true" : undefined}
      >
        <RadekDatum zavod={zavod} viditelne={sDatem} />
        <span className="radek-stred">
          <span className="radek-nazev">{zavod.nazev}</span>
          <span className="radek-misto">
            <Vlajka zeme={zavod.zeme} />
            {zavod.misto}
            {kratsi.length > 0 && (
              <>, {t.takeTrasy(new Intl.ListFormat(t.htmlLang).format(kratsi))}</>
            )}
          </span>
        </span>
        <HoryTras trasy={zavod.trasy} />
        <span className="radek-cisla">
          <span className="radek-cislo">
            {nejdelsi ? (
              <>
                {cislo(nejdelsi.km)} <small>km</small>
              </>
            ) : (
              <span className="radek-nezname">{t.kmNezname}</span>
            )}
          </span>
          <span className="radek-cislo">
            {nejdelsi && nejdelsi.hm !== null ? (
              <>
                {nejdelsi.hm} <small>{t.jednotkaHm}</small>
              </>
            ) : (
              <span className="radek-nezname">{t.hmNezname}</span>
            )}
          </span>
        </span>
        {profil && <span className="jen-ctecka">{t.profily[profil.profil.klic]}</span>}
      </button>
      <Poznamky zavod={zavod} />
      {children}
    </li>
  );
}

export function RadekDatum({ zavod, viditelne }: { zavod: Zavod; viditelne: boolean }) {
  const t = useTexty();
  if (!zavod.datum) {
    return <span className="radek-datum radek-datum--chybi">{t.bezTerminu}</span>;
  }
  const den = Number(zavod.datum.slice(8));
  const denTydne = t.dnyZkratky[new Date(zavod.datum + "T12:00:00").getDay()];
  return (
    <span className="radek-datum">
      <span className={viditelne ? undefined : "jen-ctecka"}>
        {den} <small>{denTydne}</small>
      </span>
    </span>
  );
}
