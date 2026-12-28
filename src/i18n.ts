import { createContext, useContext } from "react";
import type { Uzavirky, Zavod, Zeme } from "./types";
import type { KlicProfilu } from "./ui";

/* Přepínání jazyka bez knihovny: slovník textů rozhraní + volitelné
   německé a italské znění datových polí (Zavod.de, Zavod.it). Typ Texty
   zajistí, že když v jednom jazyce nějaký text chybí, build spadne. */

export type Jazyk = "cs" | "de" | "it";

export interface Texty {
  htmlLang: string;
  titulekStranky: string;
  nadpis: string;
  titulekCcs: string;     // stránka #ccs: titulek, nadpis, výběr a patička
  nadpisCcs: string;
  vyberCcs: string;
  rozsahCcs: string;
  navod: string;          // jak číst hory v hlavičce
  nejblizsi: string;
  zaDni: (dni: number) => string;
  navKalendar: string;
  navPrihlasky: string;
  navPrihlaskyKratce: string;  // na mobilu, ať se menu vejde na jeden řádek
  vyberJazyka: string;
  vyberSezony: string;
  vyberZeme: string;
  vyberPohledu: string;
  vseZeme: string;
  seznam: string;
  kalendar: string;
  prazdno: string;
  rozsah: string;         // tři odstavce v patičce
  stupne: string;
  poznamka: string;
  pocetZavodu: (pocet: number) => string;
  mesiceNadpis: string;
  mesice: string[];
  mesiceZkratky: string[];
  dnyZkratky: string[];   // indexováno podle Date.getDay(), neděle = 0
  profily: Record<KlicProfilu, string>;
  uzavirky: Record<Uzavirky, string>;
  uzavreno: string;
  casovka: string;
  probehlo: string;
  terminKOvereni: string;
  bezTerminu: string;
  jednotkaHm: string;
  hmNezname: string;
  kmNezname: string;
  takeTrasy: (delky: string) => string;
  vybranyZavod: string;
  trasyNedoplneny: string;
  silnice: string;
  startovne: string;
  potom: string;          // mezi cenovými stupni: „do 31. 12. 65 €, potom 70 €"
  uzaverkaPrihlasek: string;
  nedoplneno: string;
  webZavodu: string;
  odkazNedoplnen: string;
  kdoJede: string;
  zdroj: string;
  nazvyZemi: Record<Zeme, string>;
}

const CS: Texty = {
  htmlLang: "cs",
  titulekStranky: "Roadbook: silniční maratony střední Evropy",
  nadpis: "Silniční maratony střední Evropy",
  titulekCcs: "Roadbook: závody CCS",
  nadpisCcs: "Závody CCS",
  vyberCcs: "Jen závody, které bychom mohli jet s naším týmem.",
  rozsahCcs: "Tady jsou jen závody pro náš tým. Všechny ostatní najdeš v kalendáři.",
  navod:
    "Každá hora je jeden závod: čím širší, tím delší, čím vyšší, tím víc " +
    "výškových metrů.",
  nejblizsi: "Nejbližší závod:",
  zaDni: (n) =>
    n === 0 ? "dnes" : n === 1 ? "zítra" : `za\u00a0${n}\u00a0${n >= 2 && n <= 4 ? "dny" : "dní"}`,
  navKalendar: "Kalendář",
  navPrihlasky: "Kdo jede? (německy)",
  navPrihlaskyKratce: "Kdo jede? (DE)",
  vyberJazyka: "Jazyk",
  vyberSezony: "Sezóna",
  vyberZeme: "Země",
  vyberPohledu: "Zobrazení",
  vseZeme: "Všechny země",
  seznam: "Seznam",
  kalendar: "Kalendář",
  prazdno: "V téhle zemi zatím žádný závod nemáme. Zkus jinou zemi nebo sezónu.",
  rozsah:
    "Velké hobby závody v Česku a Rakousku, k tomu příhraniční Německo, " +
    "Slovensko a Itálie a vybrané závody v Chorvatsku.",
  stupne:
    "Barva hory říká, kolik metrů se nastoupá na jeden kilometr: rovina do 8, " +
    "zvlněná do 15, kopcovitá do 22, horská víc než 22.",
  poznamka:
    "Termíny pocházejí z rychlé rešerše, před přihlášením si je ověř " +
    "u pořadatele. Zdroj je uvedený u každého závodu.",
  pocetZavodu: (n) =>
    `${n} ${n === 1 ? "závod" : n >= 2 && n <= 4 ? "závody" : "závodů"}`,
  mesiceNadpis: "Měsíce sezóny",
  mesice: [
    "Leden", "Únor", "Březen", "Duben", "Květen", "Červen",
    "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec",
  ],
  mesiceZkratky: [
    "Led", "Úno", "Bře", "Dub", "Kvě", "Čvn",
    "Čvc", "Srp", "Zář", "Říj", "Lis", "Pro",
  ],
  dnyZkratky: ["ne", "po", "út", "st", "čt", "pá", "so"],
  profily: {
    rovina: "rovina",
    zvlnena: "zvlněná",
    kopcovita: "kopcovitá",
    horska: "horská",
  },
  uzavirky: {
    plna: "Plně uzavřené",
    castecna: "Částečně uzavřené",
    provoz: "Za provozu",
    nezname: "Uzavírky neověřeny",
  },
  uzavreno: "Uzavřené silnice",
  casovka: "Časovka",
  probehlo: "Už se jelo",
  terminKOvereni: "Termín zatím nepotvrzený",
  bezTerminu: "Bez termínu",
  jednotkaHm: "hm",
  hmNezname: "Převýšení neznáme",
  kmNezname: "Délku neznáme",
  takeTrasy: (delky) => `také ${delky}\u00a0km`,
  vybranyZavod: "Vybraný závod",
  trasyNedoplneny: "Trasy zatím neznáme.",
  silnice: "Silnice",
  startovne: "Startovné",
  potom: "potom",
  uzaverkaPrihlasek: "Uzávěrka přihlášek",
  nedoplneno: "nedoplněno",
  webZavodu: "Web závodu",
  odkazNedoplnen: "Web závodu neznáme",
  kdoJede: "Kdo jede?",
  zdroj: "Zdroj:",
  nazvyZemi: {
    CZ: "Česko",
    AT: "Rakousko",
    DE: "Německo",
    SK: "Slovensko",
    IT: "Itálie",
    HR: "Chorvatsko",
  },
};

const DE: Texty = {
  htmlLang: "de",
  titulekStranky: "Roadbook: Radmarathons in Mitteleuropa",
  nadpis: "Radmarathons in Mitteleuropa",
  titulekCcs: "Roadbook: CCS-Rennen",
  nadpisCcs: "CCS-Rennen",
  vyberCcs: "Nur Rennen, die wir mit unserem Team fahren könnten.",
  rozsahCcs: "Hier stehen nur die Rennen für unser Team. Alle anderen stehen im Kalender.",
  navod:
    "Jeder Berg ist ein Rennen: je breiter, desto länger, je höher, desto " +
    "mehr Höhenmeter.",
  nejblizsi: "Nächstes Rennen:",
  zaDni: (n) => (n === 0 ? "heute" : n === 1 ? "morgen" : `in\u00a0${n}\u00a0Tagen`),
  navKalendar: "Kalender",
  navPrihlasky: "Wer fährt mit?",
  navPrihlaskyKratce: "Wer fährt mit?",
  vyberJazyka: "Sprache",
  vyberSezony: "Saison",
  vyberZeme: "Land",
  vyberPohledu: "Ansicht",
  vseZeme: "Alle Länder",
  seznam: "Liste",
  kalendar: "Kalender",
  prazdno: "In diesem Land haben wir noch kein Rennen. Probier ein anderes Land oder eine andere Saison.",
  rozsah:
    "Große Jedermannrennen in Tschechien und Österreich, dazu grenznahe " +
    "Rennen in Deutschland, der Slowakei und Italien sowie ausgewählte " +
    "Rennen in Kroatien.",
  stupne:
    "Die Farbe zeigt, wie viele Höhenmeter auf einen Kilometer kommen: flach " +
    "bis 8, wellig bis 15, hügelig bis 22, bergig mehr als 22.",
  poznamka:
    "Die Termine stammen aus einer schnellen Recherche, bitte prüf sie vor " +
    "der Anmeldung beim Veranstalter. Die Quelle steht bei jedem Rennen.",
  pocetZavodu: (n) => `${n} Rennen`,
  mesiceNadpis: "Monate der Saison",
  mesice: [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember",
  ],
  mesiceZkratky: [
    "Jan", "Feb", "März", "Apr", "Mai", "Juni",
    "Juli", "Aug", "Sep", "Okt", "Nov", "Dez",
  ],
  dnyZkratky: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"],
  profily: {
    rovina: "flach",
    zvlnena: "wellig",
    kopcovita: "hügelig",
    horska: "bergig",
  },
  uzavirky: {
    plna: "Komplett gesperrt",
    castecna: "Teilweise gesperrt",
    provoz: "Bei laufendem Verkehr",
    nezname: "Sperren nicht bestätigt",
  },
  uzavreno: "Straßen gesperrt",
  casovka: "Zeitfahren",
  probehlo: "Schon gefahren",
  terminKOvereni: "Termin noch nicht bestätigt",
  bezTerminu: "Termin offen",
  jednotkaHm: "Hm",
  hmNezname: "Höhenmeter offen",
  kmNezname: "Länge offen",
  takeTrasy: (delky) => `auch ${delky}\u00a0km`,
  vybranyZavod: "Ausgewähltes Rennen",
  trasyNedoplneny: "Die Strecken sind noch nicht bekannt.",
  silnice: "Straßen",
  startovne: "Startgeld",
  potom: "danach",
  uzaverkaPrihlasek: "Anmeldeschluss",
  nedoplneno: "keine Angabe",
  webZavodu: "Website des Rennens",
  odkazNedoplnen: "Kein Link hinterlegt",
  kdoJede: "Wer fährt mit?",
  zdroj: "Quelle:",
  nazvyZemi: {
    CZ: "Tschechien",
    AT: "Österreich",
    DE: "Deutschland",
    SK: "Slowakei",
    IT: "Italien",
    HR: "Kroatien",
  },
};

const IT: Texty = {
  htmlLang: "it",
  titulekStranky: "Roadbook: granfondo dell'Europa centrale",
  nadpis: "Granfondo dell'Europa centrale",
  titulekCcs: "Roadbook: gare CCS",
  nadpisCcs: "Gare CCS",
  vyberCcs: "Solo gare che potremmo correre con la nostra squadra.",
  rozsahCcs: "Qui ci sono solo le gare per la nostra squadra. Tutte le altre sono nel calendario.",
  navod:
    "Ogni montagna è una gara: più è larga, più è lunga; più è alta, più " +
    "dislivello c'è.",
  nejblizsi: "Prossima gara:",
  zaDni: (n) => (n === 0 ? "oggi" : n === 1 ? "domani" : `tra\u00a0${n}\u00a0giorni`),
  navKalendar: "Calendario",
  navPrihlasky: "Chi partecipa? (in tedesco)",
  navPrihlaskyKratce: "Chi partecipa? (DE)",
  vyberJazyka: "Lingua",
  vyberSezony: "Stagione",
  vyberZeme: "Paese",
  vyberPohledu: "Vista",
  vseZeme: "Tutti i paesi",
  seznam: "Elenco",
  kalendar: "Calendario",
  prazdno: "In questo paese non abbiamo ancora gare. Prova un altro paese o un'altra stagione.",
  rozsah:
    "Grandi gare amatoriali in Repubblica Ceca e Austria, più le zone di " +
    "confine di Germania, Slovacchia e Italia e una selezione di gare in " +
    "Croazia.",
  stupne:
    "Il colore indica quanti metri di dislivello ci sono per chilometro: " +
    "pianeggiante fino a 8, ondulato fino a 15, collinare fino a 22, montagna " +
    "oltre 22.",
  poznamka:
    "Le date provengono da una ricerca rapida: verificale presso " +
    "l'organizzatore prima di iscriverti. La fonte è indicata per ogni gara.",
  pocetZavodu: (n) => `${n} ${n === 1 ? "gara" : "gare"}`,
  mesiceNadpis: "Mesi della stagione",
  mesice: [
    "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
    "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
  ],
  mesiceZkratky: [
    "Gen", "Feb", "Mar", "Apr", "Mag", "Giu",
    "Lug", "Ago", "Set", "Ott", "Nov", "Dic",
  ],
  dnyZkratky: ["dom", "lun", "mar", "mer", "gio", "ven", "sab"],
  profily: {
    rovina: "pianeg\u00adgiante", // pod trasou se na telefonu smí rozdělit
    zvlnena: "ondulato",
    kopcovita: "collinare",
    horska: "montagna",
  },
  uzavirky: {
    plna: "Completamente chiuse",
    castecna: "Parzialmente chiuse",
    provoz: "Aperte al traffico",
    nezname: "Chiusure non verificate",
  },
  uzavreno: "Strade chiuse",
  casovka: "Cronometro",
  probehlo: "Già disputata",
  terminKOvereni: "Data non ancora confermata",
  bezTerminu: "Data da definire",
  jednotkaHm: "m",
  hmNezname: "Dislivello non noto",
  kmNezname: "Lunghezza non nota",
  takeTrasy: (delky) => `anche ${delky}\u00a0km`,
  vybranyZavod: "Gara selezionata",
  trasyNedoplneny: "I percorsi non sono ancora noti.",
  silnice: "Strade",
  startovne: "Quota",
  potom: "poi",
  uzaverkaPrihlasek: "Chiusura iscrizioni",
  nedoplneno: "non indicato",
  webZavodu: "Sito della gara",
  odkazNedoplnen: "Link non disponibile",
  kdoJede: "Chi partecipa?",
  zdroj: "Fonte:",
  nazvyZemi: {
    CZ: "Rep. Ceca",
    AT: "Austria",
    DE: "Germania",
    SK: "Slovacchia",
    IT: "Italia",
    HR: "Croazia",
  },
};

export const TEXTY: Record<Jazyk, Texty> = { cs: CS, de: DE, it: IT };

/** Každý jazyk se nabízí svým vlastním jménem. */
export const NAZVY_JAZYKU: Record<Jazyk, string> = {
  cs: "Česky",
  de: "Deutsch",
  it: "Italiano",
};

const JAZYKY_ULOZENE: readonly string[] = ["cs", "de", "it"];

const KLIC_ULOZISTE = "roadbook-jazyk";

/** Uložená volba, jinak jazyk prohlížeče (německy a italsky mluvícím
    rovnou jejich jazyk, ostatním čeština). */
export function vychoziJazyk(): Jazyk {
  try {
    const ulozeny = window.localStorage.getItem(KLIC_ULOZISTE);
    if (ulozeny && JAZYKY_ULOZENE.includes(ulozeny)) return ulozeny as Jazyk;
  } catch {
    // úložiště nedostupné (soukromé okno, zablokovaná data) — jen se nepamatuje
  }
  const prohlizec = (navigator.language || "").toLowerCase();
  if (prohlizec.startsWith("de")) return "de";
  if (prohlizec.startsWith("it")) return "it";
  return "cs";
}

export function ulozJazyk(jazyk: Jazyk): void {
  try {
    window.localStorage.setItem(KLIC_ULOZISTE, jazyk);
  } catch {
    // viz vychoziJazyk
  }
}

/** Závod s textovými poli v daném jazyce; chybějící překlad = originál. */
export function lokalizujZavod(z: Zavod, jazyk: Jazyk): Zavod {
  const d = jazyk === "cs" ? undefined : z[jazyk];
  if (d === undefined) return z;
  return {
    ...z,
    nazev: d.nazev ?? z.nazev,
    misto: d.misto ?? z.misto,
    region: d.region ?? z.region,
    startovne: d.startovne ?? z.startovne,
    zdroj: d.zdroj ?? z.zdroj,
    trasy: d.trasy
      ? z.trasy.map((t, i) => ({ ...t, nazev: d.trasy?.[i] ?? t.nazev }))
      : z.trasy,
  };
}

export const TextyContext = createContext<Texty>(CS);

export function useTexty(): Texty {
  return useContext(TextyContext);
}
