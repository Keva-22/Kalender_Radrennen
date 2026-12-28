import type { Zavod } from "./types";

/* Sdílené odvozené hodnoty a pomocné funkce pro kalendář.
   Texty (názvy profilů, měsíců, dnů…) jsou v i18n.ts. */

export type KlicProfilu = "rovina" | "zvlnena" | "kopcovita" | "horska";

export interface ProfilTrati {
  klic: KlicProfilu;
  max: number; // horní hranice převýšení na kilometr (hm/km)
}

export const PROFILY: ProfilTrati[] = [
  { klic: "rovina", max: 8 },
  { klic: "zvlnena", max: 15 },
  { klic: "kopcovita", max: 22 },
  { klic: "horska", max: Infinity },
];

interface MerenaTrasa {
  nazev: string;
  km: number;
  hm: number;
}

export function profilTrasy(km: number, hm: number): ProfilTrati {
  const pomer = hm / km;
  return PROFILY.find((p) => pomer <= p.max)!;
}

export interface ProfilZavodu {
  profil: ProfilTrati;
  pomer: number;
  trasa: MerenaTrasa;
}

/** Profil nejdelší trasy, u které známe km i hm; null, když žádná taková není. */
export function profilZavodu(zavod: Zavod): ProfilZavodu | null {
  const merene = zavod.trasy.filter(
    (t): t is MerenaTrasa => t.km !== null && t.hm !== null,
  );
  if (merene.length === 0) return null;
  const nejdelsi = merene.reduce((a, b) => (b.km > a.km ? b : a));
  return {
    profil: profilTrasy(nejdelsi.km, nejdelsi.hm),
    pomer: nejdelsi.hm / nejdelsi.km,
    trasa: nejdelsi,
  };
}

/** Nejdelší trasa závodu; při shodě délky ta se známým převýšením.
    null, když žádná trasa nemá délku. Její čísla ukazuje řádek seznamu. */
export function nejdelsiTrasa(zavod: Zavod): { km: number; hm: number | null } | null {
  let nej: { km: number; hm: number | null } | null = null;
  for (const t of zavod.trasy) {
    if (t.km === null) continue;
    if (nej === null || t.km > nej.km || (t.km === nej.km && nej.hm === null)) {
      nej = { km: t.km, hm: t.hm };
    }
  }
  return nej;
}

/** Číslo pro zobrazení s desetinnou čárkou (česky, německy i italsky stejně). */
export function cislo(n: number): string {
  return String(n).replace(".", ",");
}

/** Pevné mezery v datech, cenách a délkách, ať se „28. 9. 2026" ani „140 km"
    nerozdělí na konci řádku. */
export function nezlomit(text: string): string {
  return text.replace(/(\d\.?) (?=\d|km\b|€|Kč)/g, "$1\u00a0");
}

/** Dlouhá složenina se smí v úzkém sloupci zalomit: „Dolomitenrad-rundfahrt",
    „Bayerwald-runde". */
export function zalomitelny(nazev: string): string {
  return nazev.replace(/(\p{L}{8,})(rundfahrt|runde)/u, "$1\u00ad$2");
}

/** 'YYYY-MM-DD' → '9. 6. 2027'. */
export function datumSlovy(datum: string): string {
  const [rok, mesic, den] = datum.split("-").map(Number);
  return `${den}. ${mesic}. ${rok}`;
}

/** 'YYYY-MM-DD' → „Sonntag, 4. Juli 2027" / „neděle 4. července 2027". */
export function datumCele(datum: string, jazyk: string): string {
  return new Intl.DateTimeFormat(jazyk, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(datum + "T12:00:00"));
}

/** Pondělí týdne, do kterého datum patří ('YYYY-MM-DD'). Závody jednoho
    víkendu tak dostanou stejný klíč. */
function klicTydne(datum: string): string {
  const d = new Date(datum + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Název bez dovětku za pomlčkou („L'Etape Czech Republic — Flache Etappe"
    → „L'Etape Czech Republic"), pro místa, kam se celý nevejde. */
export function kratkyNazev(zavod: Zavod): string {
  return zavod.nazev.split(" — ")[0];
}

/** Závody po měsících ve stejném pořadí, v jakém přišly. */
export function poMesicich(zavody: Zavod[]): [string, Zavod[]][] {
  const skupiny = new Map<string, Zavod[]>();
  for (const z of zavody) {
    const klic = klicMesice(z);
    const skupina = skupiny.get(klic);
    if (skupina) skupina.push(z);
    else skupiny.set(klic, [z]);
  }
  return [...skupiny.entries()];
}

/** Závody jednoho měsíce po víkendech; ty bez termínu tvoří poslední skupinu. */
export function poVikendech(zavody: Zavod[]): Zavod[][] {
  const skupiny = new Map<string, Zavod[]>();
  for (const z of zavody) {
    const klic = z.datum ? klicTydne(z.datum) : "bez terminu";
    const skupina = skupiny.get(klic);
    if (skupina) skupina.push(z);
    else skupiny.set(klic, [z]);
  }
  return [...skupiny.values()];
}

/** Počet dní z data `dnes` do data `datum` (obě 'YYYY-MM-DD'). */
export function dniDo(datum: string, dnes: string): number {
  const poledne = (d: string) => new Date(d + "T12:00:00").getTime();
  return Math.round((poledne(datum) - poledne(dnes)) / (24 * 60 * 60 * 1000));
}

/** 'YYYY-MM' — z termínu, nebo z odhadovaného měsíce u závodů bez termínu. */
export function klicMesice(zavod: Zavod): string {
  return zavod.datum ? zavod.datum.slice(0, 7) : (zavod.odhadMesic ?? "");
}

/** Rok, do jehož sezóny závod patří. */
export function sezonaZavodu(zavod: Zavod): string {
  return klicMesice(zavod).slice(0, 4);
}

/** Řazení podle měsíce a data; závody bez termínu jdou na konec svého měsíce. */
export function porovnejZavody(a: Zavod, b: Zavod): number {
  const ka = klicMesice(a);
  const kb = klicMesice(b);
  if (ka !== kb) return ka < kb ? -1 : 1;
  if (!a.datum && !b.datum) return 0;
  if (!a.datum) return 1;
  if (!b.datum) return -1;
  return a.datum < b.datum ? -1 : 1;
}
