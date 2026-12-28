import type { Trasa } from "../types";
import { cestaHory } from "../pohori";
import { profilTrasy } from "../ui";

/* Profil závodu v řádku: každá trasa jako hora, všechny startují vlevo ze
   stejného místa. Měřítko je u všech řádků stejné, takže se dají porovnat
   pohledem. Když převýšení neznáme u žádné trasy, zbude přerušovaná čára
   dlouhá jako ta nejdelší. */

const KM = 0.34;
const HM = 0.0112;
const VYSKA = 63;
/* Obrázek zabírá v řádku jen 52 px; vrcholky nejvyšších hor z něj vyčnívají
   do mezery nad řádkem. */
const VIDITELNE = 52;

export function HoryTras({ trasy }: { trasy: Trasa[] }) {
  const serazene = trasy
    .filter((t): t is Trasa & { km: number } => t.km !== null)
    .sort((a, b) => b.km - a.km);
  const bezVysky = serazene.length > 0 && serazene.every((t) => t.hm === null);
  return (
    <svg
      className="hory-tras"
      viewBox={`0 ${VYSKA + 1 - VIDITELNE} 104 ${VIDITELNE}`}
      preserveAspectRatio="xMinYMax slice"
      aria-hidden="true"
    >
      {serazene.map((t, i) => {
        const sirka = t.km * KM;
        return t.hm !== null ? (
          <path
            key={i}
            className={`stupen--${profilTrasy(t.km, t.hm).klic}`}
            d={cestaHory(sirka / 2, sirka, t.hm * HM, VYSKA)}
          />
        ) : null;
      })}
      {bezVysky && (
        <path className="usek" d={`M0 ${VYSKA - 1.5}H${serazene[0].km * KM}`} />
      )}
      <path className="zem" d={`M0 ${VYSKA + 0.5}H104`} />
    </svg>
  );
}
