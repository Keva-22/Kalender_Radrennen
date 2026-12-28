import type { CSSProperties } from "react";
import type { Trasa } from "../types";
import { cestaHory } from "../pohori";
import { cislo, nezlomit, profilTrasy, zalomitelny } from "../ui";
import { useTexty } from "../i18n";

/* Trasy závodu vedle sebe na silnici, od nejkratší: nahoře převýšení,
   na silnici délka, pod ní název a stupeň obtížnosti. */

const KM = 0.5; // px na kilometr, když je dost místa
const SIRKA = 326; // širší než tohle hory jednoho závodu dohromady nejsou
const SKLON = 0.068; // px na metr převýšení ku px na kilometr
const NEJUZSI = 78; // sloupec s popisky
const OKRAJ = 12; // o tolik je sloupec širší než hora
const TELEFON = "(100vw - 2 * var(--okraj))"; // šířka obrázku na telefonu

/** Kolik pixelů má kilometr, pro všechny trasy závodu stejně. Na úzkém telefonu
    jen tolik, aby se sloupce vešly vedle sebe. Přitom může prvních i nejkratších
    tras stát na nejmenší šířce a delší si rozdělí zbytek: spočítají se všechny
    možnosti a platí ta nejmenší. */
function meritko(delky: number[], nejuzsi: string): string {
  const soucet = (od: number) => Math.max(1, delky.slice(od).reduce((a, b) => a + b, 0));
  const naTelefonu = delky.map(
    (_, i) => `(${TELEFON} - ${i} * ${nejuzsi} - ${(delky.length - i) * OKRAJ}px) / ${soucet(i)}`,
  );
  return `min(${Math.min(KM, SIRKA / soucet(0))}px, ${naTelefonu.join(", ")})`;
}

/** „Tour A – 200 km" → „Tour A", „112 km" → "": délka stojí na silnici. */
function nazevBezDelky(t: Trasa): string {
  const delka = t.km === null ? "" : `${cislo(t.km)} km`;
  if (t.nazev === delka) return "";
  return zalomitelny(
    nezlomit(t.nazev.endsWith(` – ${delka}`) ? t.nazev.slice(0, -delka.length - 3) : t.nazev),
  );
}

export function ObrazTras({ trasy }: { trasy: Trasa[] }) {
  const t = useTexty();
  if (trasy.length === 0) return <p className="bez-tras">{t.trasyNedoplneny}</p>;

  const serazene = [...trasy].sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  const delky = serazene.map((tr) => tr.km ?? 0);
  const nejuzsi = `min(${NEJUZSI}px, ${TELEFON} / ${delky.length})`;
  const sloupce = delky.map(
    (km) => `minmax(max(${nejuzsi}, ${km} * var(--km) + ${OKRAJ}px), max-content)`,
  );

  return (
    <ul
      className="trasy"
      style={
        {
          "--km": meritko(delky, nejuzsi),
          gridTemplateColumns: `1fr ${sloupce.join(" ")} 1fr`,
        } as CSSProperties
      }
    >
      {serazene.map((tr, i) => {
        const stupen = tr.km !== null && tr.hm !== null ? profilTrasy(tr.km, tr.hm).klic : null;
        // hora v kilometrech, na pixely ji převede --km
        const sirka = tr.km ?? 0;
        const vyska = (tr.hm ?? 0) * SKLON;
        const nazev = nazevBezDelky(tr);
        return (
          <li key={tr.nazev} className="trasa" style={{ gridColumn: i + 2 }}>
            <span className="trasa-hora">
              <span className={"trasa-hm" + (tr.hm === null ? " trasa-hm--nezname" : "")}>
                {tr.hm !== null ? `${tr.hm} ${t.jednotkaHm}` : t.hmNezname}
              </span>
              {stupen && (
                <svg
                  viewBox={`0 0 ${sirka} ${vyska}`}
                  style={{ width: `calc(${sirka} * var(--km))`, height: `calc(${vyska} * var(--km))` }}
                  aria-hidden="true"
                >
                  <path
                    className={`stupen--${stupen}`}
                    d={cestaHory(sirka / 2, sirka, vyska, vyska)}
                  />
                </svg>
              )}
            </span>
            <span className="trasa-km">{tr.km !== null ? `${cislo(tr.km)} km` : t.kmNezname}</span>
            <span className="trasa-popis">
              {nazev && <span className="trasa-nazev">{nazev}</span>}
              {stupen && <span>{t.profily[stupen]}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
