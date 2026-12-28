import type { Trasa } from "../types";
import { cestaHory } from "../pohori";
import { cislo, nezlomit, profilTrasy } from "../ui";
import { useTexty } from "../i18n";

/* Trasy závodu vedle sebe na silnici, od nejkratší: nahoře převýšení,
   na silnici délka, pod ní název a stupeň obtížnosti. */

const SIRKA = 326; // vejde se i do telefonu
const KM = 0.5;
const SKLON = 0.068; // px na metr převýšení ku px na kilometr
const NEJUZSI = 78;

/** „Tour A – 200 km" → „Tour A", „112 km" → "": délka stojí na silnici. */
function nazevBezDelky(t: Trasa): string {
  const delka = t.km === null ? "" : `${cislo(t.km)} km`;
  if (t.nazev === delka) return "";
  return nezlomit(
    t.nazev.endsWith(` – ${delka}`) ? t.nazev.slice(0, -delka.length - 3) : t.nazev,
  );
}

export function ObrazTras({ trasy }: { trasy: Trasa[] }) {
  const t = useTexty();
  if (trasy.length === 0) return <p className="bez-tras">{t.trasyNedoplneny}</p>;

  const serazene = [...trasy].sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  const celkem = serazene.reduce((n, tr) => n + (tr.km ?? 0), 0);
  const km = Math.min(KM, SIRKA / Math.max(celkem, 1));
  const hm = km * SKLON;

  return (
    <ul
      className="trasy"
      style={{
        gridTemplateColumns: `1fr ${serazene
          .map((tr) => `minmax(${Math.round(Math.max(NEJUZSI, (tr.km ?? 0) * km + 12))}px, max-content)`)
          .join(" ")} 1fr`,
      }}
    >
      {serazene.map((tr, i) => {
        const stupen = tr.km !== null && tr.hm !== null ? profilTrasy(tr.km, tr.hm).klic : null;
        const sirka = Math.max(1, (tr.km ?? 0) * km);
        const vyska = (tr.hm ?? 0) * hm;
        const nazev = nazevBezDelky(tr);
        return (
          <li key={tr.nazev} className="trasa" style={{ gridColumn: i + 2 }}>
            <span className="trasa-hora">
              <span className={"trasa-hm" + (tr.hm === null ? " trasa-hm--nezname" : "")}>
                {tr.hm !== null ? `${tr.hm} ${t.jednotkaHm}` : t.hmNezname}
              </span>
              {stupen && (
                <svg width={sirka} height={vyska} aria-hidden="true">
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
