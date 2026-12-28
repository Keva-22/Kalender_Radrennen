import type { Zavod } from "./types";
import { klicMesice, profilZavodu, type KlicProfilu } from "./ui";

/* Pohoří sezóny: každý závod je hora v jednom společném měřítku. Šířka jsou
   kilometry a výška převýšení nejdelší trasy, u které známe obojí. Sklon
   svahu je tak přímo převýšení na kilometr. Tady se jen počítá, kreslí
   components/Pohori.tsx. */

/* ── časová osa ───────────────────────────────────────────────────── */

export interface MesicOsy {
  klic: string; // 'YYYY-MM'
  dni: number;
}

/** Měsíce od prvního do posledního závodu, i s prázdnými mezi nimi. */
export function mesiceOsy(zavody: Zavod[]): MesicOsy[] {
  const klice = zavody.map(klicMesice).sort();
  if (klice.length === 0) return [];
  const posledni = klice[klice.length - 1];
  const mesice: MesicOsy[] = [];
  let [rok, mesic] = klice[0].split("-").map(Number);
  for (;;) {
    const klic = `${rok}-${String(mesic).padStart(2, "0")}`;
    mesice.push({ klic, dni: new Date(Date.UTC(rok, mesic, 0)).getUTCDate() });
    if (klic >= posledni) return mesice;
    mesic += 1;
    if (mesic > 12) {
      mesic = 1;
      rok += 1;
    }
  }
}

/** Poloha dne na ose: 0 = začátek prvního měsíce, 1 = konec posledního.
    Dny mimo osu vrací hodnotu mimo rozsah 0–1. */
export function naOse(datum: string, mesice: MesicOsy[]): number {
  const poledne = (d: string) => Date.parse(d + "T12:00:00Z");
  const celkem = mesice.reduce((n, m) => n + m.dni, 0);
  const odZacatku = (poledne(datum) - poledne(mesice[0].klic + "-01")) / (24 * 60 * 60 * 1000);
  return (odZacatku + 0.5) / celkem;
}

/** Den, na kterém hora stojí. Závod bez termínu patří na konec svého měsíce,
    stejně jako v seznamu. */
function denNaOse(z: Zavod, mesice: MesicOsy[]): string {
  if (z.datum) return z.datum;
  const klic = klicMesice(z);
  const dni = mesice.find((m) => m.klic === klic)?.dni ?? 28;
  return `${klic}-${String(dni - 4).padStart(2, "0")}`;
}

/* ── hory a jejich popisky ────────────────────────────────────────── */

export interface Hora {
  zavod: Zavod;
  x: number; // vrchol, vodorovně
  sirka: number;
  vyska: number; // 0 = převýšení neznáme
  klic: KlicProfilu | null;
  /** Popisek stojí svisle nad vrcholem; `y` je výška jeho spodku nad zemí. */
  popisek: { radky: string[]; x: number; y: number; delka: number; sirka: number } | null;
}

export interface Rozvrzeni {
  mesice: MesicOsy[];
  od: number; // px, kde osa začíná a končí
  do: number;
  km: number; // px na kilometr
  hm: number; // px na metr převýšení
  /** Řádky popisku: název závodu, na stránce přihlášek i kdo jede. */
  popisek: (z: Zavod) => string[] | null;
  delka: (text: string) => number;
}

/** Řádkování popisků v px, zároveň rozestup dvou sousedních. */
export const RADEK_POPISKU = 16;

/** Závod bez převýšení nemá horu, jen kroužek na silnici takhle vysoký. */
export const VYSKA_KROUZKU = 11;

export function rozlozHory(zavody: Zavod[], r: Rozvrzeni): Hora[] {
  const hory: Hora[] = zavody.map((z) => {
    const p = profilZavodu(z);
    return {
      zavod: z,
      x: r.od + naOse(denNaOse(z, r.mesice), r.mesice) * (r.do - r.od),
      sirka: (p?.trasa.km ?? 0) * r.km,
      vyska: (p?.trasa.hm ?? 0) * r.hm,
      klic: p?.profil.klic ?? null,
      popisek: null,
    };
  });
  hory.sort((a, b) => a.x - b.x || b.vyska - a.vyska);

  // nejvyšší místo pohoří mezi x1 a x2
  const obrys = (x1: number, x2: number) =>
    Math.max(0, ...hory.map((h) => vyskaV(h, Math.min(x2, Math.max(x1, h.x)))));

  const sPopiskem = hory.flatMap((h) => {
    const radky = r.popisek(h.zavod);
    return radky === null ? [] : [{ h, radky, x: h.x, sirka: radky.length * RADEK_POPISKU }];
  });

  // popisky závodů z jednoho víkendu se rozestoupí, pořadí zůstává
  for (let kolo = 0; kolo < 300; kolo++) {
    let posun = 0;
    for (let i = 1; i < sPopiskem.length; i++) {
      const [a, b] = [sPopiskem[i - 1], sPopiskem[i]];
      const chybi = (a.sirka + b.sirka) / 2 - (b.x - a.x);
      if (chybi > 0.05) {
        a.x -= chybi / 2;
        b.x += chybi / 2;
        posun += chybi;
      }
    }
    if (posun < 0.5) break;
  }

  for (const { h, radky, x, sirka } of sPopiskem) {
    const pulka = sirka / 2 + 1;
    h.popisek = {
      radky,
      x,
      // odsunutý popisek potřebuje víc místa na zalomenou linku
      y:
        Math.max(h.vyska || VYSKA_KROUZKU, obrys(x - pulka, x + pulka)) +
        (Math.abs(x - h.x) > 3 ? 19 : 12),
      delka: Math.max(...radky.map(r.delka)),
      sirka,
    };
  }
  return hory;
}

/** Jak vysoko sahá svah hory v bodě x; vedle hory vyjde záporně. */
export function vyskaV(h: Hora, x: number): number {
  return h.vyska === 0 ? 0 : h.vyska * (1 - Math.abs(x - h.x) / (h.sirka / 2));
}

/** Trojúhelník stojící na zemi (y = `zem`), vrchol uprostřed. */
export function cestaHory(x: number, sirka: number, vyska: number, zem: number): string {
  return `M${x - sirka / 2} ${zem}L${x} ${zem - vyska}L${x + sirka / 2} ${zem}Z`;
}
