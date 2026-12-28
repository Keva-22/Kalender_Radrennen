import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Zavod } from "../types";
import {
  RADEK_POPISKU,
  VYSKA_KROUZKU,
  cestaHory,
  naOse,
  rozlozHory,
  vyskaV,
  type Hora,
  type MesicOsy,
} from "../pohori";
import { Logo } from "./Logo";

/* Hlavička všech stránek: celá sezóna jako pohoří. Hory stojí na silnici
   s měsíci (components/Silnice.tsx), která navazuje hned pod nimi.

   Je to obrázková zkratka k seznamu pod ním. Kdo chodí klávesnicí nebo se
   čtečkou, najde všechno v seznamu, proto obrázek přeskočí. */

/** plna = závod ve výběru, opar = už se jelo, prazdna = mimo výběr. */
export type VzhledHory = "plna" | "opar" | "prazdna";

interface Props {
  zavody: Zavod[];
  mesice: MesicOsy[];
  dnes: string;
  vybrany: string | null;
  vzhled: (z: Zavod) => VzhledHory;
  popisek: (z: Zavod) => string[] | null;
  odkaz: (z: Zavod) => string;
  /** Nadpis a texty. Prvky s atributem data-prekazka se měří a popisky hor
      se jim vyhnou, ať je text v kterémkoli jazyce jakkoli dlouhý. */
  children: ReactNode;
}

interface Prekazka {
  od: number;
  do: number;
  dole: number;
}

interface Rozmery {
  sirka: number;
  od: number;
  do: number;
  prekazky: Prekazka[];
}

/** Místo pro kolo před startem nebo za cílem sezóny. */
function odstupKola(sirkaOsy: number): number {
  return sirkaOsy < 700 ? 38 : 58;
}

/** Kde na ose začínají a končí měsíce: mimo sezónu zbývá na kraji místo,
    kde kolo čeká na start nebo odpočívá v cíli. */
export function odsazeniOsy(mesice: MesicOsy[], dnes: string, sirkaOsy: number) {
  const ted = mesice.length ? naOse(dnes, mesice) : 0;
  const misto = odstupKola(sirkaOsy);
  return { ted, vlevo: ted < 0 ? misto : 0, vpravo: ted > 1 ? misto : 0 };
}

const PISMO_POPISKU = '600 16px "Sofia Sans Extra Condensed", "Nahradni uzke", sans-serif';
let platno: CanvasRenderingContext2D | null = null;

function delkaPopisku(text: string): number {
  platno ??= document.createElement("canvas").getContext("2d");
  if (!platno) return text.length * 6;
  platno.font = PISMO_POPISKU;
  return platno.measureText(text).width;
}

export function Pohori({
  zavody,
  mesice,
  dnes,
  vybrany,
  vzhled,
  popisek,
  odkaz,
  children,
}: Props) {
  const obal = useRef<HTMLElement>(null);
  const [rozmery, setRozmery] = useState<Rozmery | null>(null);

  useLayoutEffect(() => {
    const el = obal.current;
    if (!el) return;
    const prekazky = [...el.querySelectorAll<HTMLElement>("[data-prekazka]")];
    function zmer() {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const osa = el.querySelector(".pohori-osa")!.getBoundingClientRect();
      const nove: Rozmery = {
        sirka: r.width,
        od: osa.left - r.left,
        do: osa.right - r.left,
        prekazky: prekazky.map((p) => {
          const b = p.getBoundingClientRect();
          return { od: b.left - r.left, do: b.right - r.left, dole: b.bottom - r.top };
        }),
      };
      setRozmery((stare) => (JSON.stringify(stare) === JSON.stringify(nove) ? stare : nove));
    }
    zmer();
    const pozorovatel = new ResizeObserver(zmer);
    pozorovatel.observe(el);
    prekazky.forEach((p) => pozorovatel.observe(p));
    // po načtení písma jsou texty i popisky jinak široké
    let zije = true;
    void document.fonts.ready.then(() => {
      if (!zije) return;
      setRozmery(null);
      zmer();
    });
    return () => {
      zije = false;
      pozorovatel.disconnect();
    };
  }, []);

  // po úvodním růstu už hory jen rychle změní podobu, bez vlny přes celou osu
  const [vyrostlo, setVyrostlo] = useState(false);
  useEffect(() => {
    const casovac = setTimeout(() => setVyrostlo(true), 1100);
    return () => clearTimeout(casovac);
  }, []);

  const obraz = useMemo(() => {
    if (!rozmery || mesice.length === 0) return null;
    const sirkaOsy = rozmery.do - rozmery.od;
    const { ted, vlevo, vpravo } = odsazeniOsy(mesice, dnes, sirkaOsy);
    const sPopisky = sirkaOsy >= 660;
    const od = rozmery.od + vlevo;
    const doX = rozmery.do - vpravo;
    const hory = rozlozHory(zavody, {
      mesice,
      od,
      do: doX,
      km: Math.min(0.58, Math.max(0.26, sirkaOsy * 0.00039)),
      hm: Math.min(0.036, Math.max(0.0195, sirkaOsy * 0.0000275)),
      popisek: sPopisky ? popisek : () => null,
      delka: delkaPopisku,
    });

    // nejnižší výška obrázku, při které se nic nedotkne textů nad horami
    let vyska = 0;
    const uvolni = (x1: number, x2: number, nahore: number, mezera: number) => {
      for (const p of rozmery.prekazky) {
        if (x2 > p.od - 14 && x1 < p.do + 14) vyska = Math.max(vyska, p.dole + mezera + nahore);
      }
    };
    for (const h of hory) {
      uvolni(h.x - 3, h.x + 3, h.vyska, 26);
      if (h.popisek) {
        const { x, y, delka, sirka } = h.popisek;
        uvolni(x - sirka / 2, x + sirka / 2, y + delka, 12);
      }
    }
    const kolo = ted < 0 ? od - 24 : ted > 1 ? doX + 26 : od + ted * (doX - od);
    return { hory, vyska: Math.ceil(vyska), kolo };
  }, [rozmery, zavody, mesice, dnes, popisek]);

  const zem = obraz?.vyska ?? 0;
  // menší hory stojí vepředu; prázdné ustoupí dozadu, pokud by tam nezmizely
  const poradi = [...(obraz?.hory ?? [])].sort((a, b) => b.vyska - a.vyska);
  const vybrane = poradi.filter((h) => vzhled(h.zavod) !== "prazdna");
  const vzadu = (h: Hora) =>
    vzhled(h.zavod) === "prazdna" && !vybrane.some((v) => vyskaV(v, h.x) > h.vyska);
  const vady = [poradi.filter(vzadu), poradi.filter((h) => !vzadu(h))];

  return (
    <header className="pohori" ref={obal} style={obraz ? { height: obraz.vyska } : undefined}>
      <div className="sirka">
        <div className="pohori-osa" />
        {children}
      </div>
      {obraz && rozmery && (
        <svg
          className={"hory" + (vyrostlo ? " hory--vyrostle" : "")}
          width={rozmery.sirka}
          height={obraz.vyska}
          aria-hidden="true"
        >
          {vady.map((hory, vada) => (
            <g key={vada}>
              {hory.map((h) => (
                <a
                  key={h.zavod.id}
                  href={odkaz(h.zavod)}
                  tabIndex={-1}
                  className={`hora hora--${vzhled(h.zavod)}`}
                  style={
                    vyrostlo
                      ? undefined
                      : { animationDelay: `${Math.round((h.x / rozmery.sirka) * 420)}ms` }
                  }
                >
                  <title>{h.zavod.nazev}</title>
                  {h.vyska > 0 ? (
                    <path
                      className={`stupen--${h.klic}`}
                      d={cestaHory(h.x, h.sirka, h.vyska, zem)}
                    />
                  ) : (
                    <circle cx={h.x} cy={zem - 6} r={4.5} />
                  )}
                </a>
              ))}
            </g>
          ))}
          {obraz.hory.map((h) => (
            <Popisek
              key={h.zavod.id}
              hora={h}
              zem={zem}
              href={odkaz(h.zavod)}
              vzhled={vzhled(h.zavod)}
              vybrany={h.zavod.id === vybrany}
            />
          ))}
          <g transform={`translate(${obraz.kolo - 17} ${zem - 27})`}>
            <Logo sirka={34} />
          </g>
        </svg>
      )}
    </header>
  );
}

function Popisek({
  hora,
  zem,
  href,
  vzhled,
  vybrany,
}: {
  hora: Hora;
  zem: number;
  href: string;
  vzhled: VzhledHory;
  vybrany: boolean;
}) {
  if (!hora.popisek) return null;
  const { radky, x, y, delka, sirka } = hora.popisek;
  // od vrcholu nejdřív šikmo do sloupce popisku, pak rovně nahoru
  const vrchol = zem - (hora.vyska || VYSKA_KROUZKU);
  const sikmo = Math.min(Math.abs(x - hora.x) * 0.7, 13);
  const linka = `M${hora.x} ${vrchol}L${x} ${vrchol - sikmo}V${zem - y + 3}`;
  return (
    <a
      href={href}
      tabIndex={-1}
      className={`popisek popisek--${vzhled}` + (vybrany ? " popisek--vybrany" : "")}
    >
      <path className="popisek-podklad" d={linka} />
      <path className="popisek-linka" d={linka} />
      <g transform={`translate(${x} ${zem - y}) rotate(-90)`}>
        <rect x={-4} y={-sirka / 2 - 1} width={delka + 9} height={sirka + 2} rx={2} />
        {radky.map((radek, i) => (
          <text key={i} y={5 + (i - (radky.length - 1) / 2) * RADEK_POPISKU}>
            {radek}
          </text>
        ))}
      </g>
    </a>
  );
}
