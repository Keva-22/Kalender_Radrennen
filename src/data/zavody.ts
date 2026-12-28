import type { Zavod } from "../types";
import { vypisKontrolu } from "../validace";
import { CCS } from "./ccs";

/* ═══════════════════════════════════════════════════════════════════
   DATA — tohle je jediný soubor, který se pravidelně edituje.
   Postup přidání nového závodu je popsaný v README.md.

   overeno:  'ok'    = termín z oficiálního webu závodu
             'check' = termín z cizího kalendáře, nutno ověřit
             'tbc'   = termín zatím nevyhlášen
   uzavirky: 'plna' | 'castecna' | 'provoz' | 'nezname'
   ═══════════════════════════════════════════════════════════════════ */

export const ZAVODY: Zavod[] = [
  // ─── 2026 ────────────────────────────────────────────────────────
  {
    id: "oetztaler-2026", nazev: "Ötztaler Radmarathon",
    misto: "Sölden", region: "Tirol", zeme: "AT",
    // 45. ročník se jel 30. 8. 2026 (4 271 startujících) — potvrzeno reportážemi
    datum: "2026-08-30", overeno: "ok", serie: null,
    trasy: [{ nazev: "Marathon", km: 227, hm: 5500 }],
    uzavirky: "nezname", startovne: null,
    web: "https://www.oetztaler-radmarathon.com",
    zdroj: "eurosport.de, rennrad-news.de (reportáže ze závodu)",

    /* ── rozšířená pole ── */
    distanceKm: 227,
    elevationM: 5500,
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 24.2
    startLocation: { city: "Sölden", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "eurosport.de, rennrad-news.de (Rennberichte)" },
    it: { zdroj: "eurosport.de, rennrad-news.de (resoconti di gara)" },
  },
  {
    id: "sauwald-2026", nazev: "SauwaldGiro",
    misto: "Sauwald", region: "Oberösterreich", zeme: "AT",
    datum: "2026-08-30", overeno: "ok", serie: null,
    trasy: [{ nazev: "Lange Runde", km: 105, hm: 1600 }],
    uzavirky: "nezname", startovne: null,
    web: null, zdroj: "pořadatel",

    /* ── rozšířená pole ── */
    distanceKm: 105,
    elevationM: 1600,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 15.2
    startLocation: { city: "Sauwald", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "Veranstalter" },
    it: { zdroj: "organizzatore" },
  },
  {
    id: "carinthia200-2026", nazev: "Carinthia200",
    misto: "Villach", region: "Kärnten", zeme: "AT",
    datum: "2026-09-20", overeno: "ok", serie: null,
    // Premiéra měla dvě trasy (článek pořadatele „Two Distances, One Motto“);
    // km/hm dle stránky Course Concept na carinthia200.com (vyhledávání
    // 21. 10. 2026). Dřívější tři trasy 125 / 155 / 200 km se nepotvrdily.
    trasy: [
      { nazev: "Carinthia105", km: 105.7, hm: 1304 },
      { nazev: "Carinthia200", km: 197.4, hm: 2731 },
    ],
    uzavirky: "plna",  // pořadatel: závod na plně uzavřených silnicích
    startovne: null,
    web: "https://carinthia200.com", zdroj: "carinthia200.com",

    /* ── rozšířená pole ── */
    distanceKm: 197.4,  // [uncertain] delší ze 2 tras
    elevationM: 2731,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 13.8
    startLocation: { city: "Villach", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://carinthia200.com/en/course-concept/",  // [uncertain] z výpisu vyhledávání, nenačteno
  },
  {
    id: "istria300-2026", nazev: "Istria300",
    misto: "Poreč", region: "Istra", zeme: "HR",
    // ročník 2026 byl mimořádně posunut z konce září kvůli změnám v kalendáři UCI
    datum: "2026-10-03", overeno: "ok", serie: null,
    trasy: [
      { nazev: "Istria300", km: 300.5, hm: 5150 },  // [uncertain]
      { nazev: "Istria209", km: 209, hm: 3250 },    // [uncertain]
      { nazev: "Istria135", km: 134.5, hm: 1800 },  // [uncertain]
    ],
    uzavirky: "plna", startovne: null,  // pořadatel: plně uzavřené silnice
    web: "https://www.istria300.com",
    zdroj: "istria300.com (vyhledávání 27. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 300.5,  // [uncertain] nejdelší ze 3 tras
    elevationM: 5150,   // [uncertain]
    profile: "hilly",   // [uncertain] odvozeno z hm/km = 17.1
    startLocation: { city: "Poreč", country: "HR" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    registrationUrl: "https://www.istria300.com/istria300-registration/",  // [uncertain] z výpisu vyhledávání, nenačteno
    sourceUrl: "https://www.istria300.com/istria300-will-take-place-on-a-new-date-next-year/",  // [uncertain]
    de: { zdroj: "istria300.com (Websuche 27. 9. 2026)" },
    it: { zdroj: "istria300.com (ricerca web 27. 9. 2026)" },
  },
  {
    id: "letape-rovinata-2026", nazev: "L'Etape Czech Republic — Rovinatá etapa",
    misto: "Pardubice", region: "Pardubický kraj", zeme: "CZ",
    // Termín dle stránky pořadatele "Rovinatá etapa 3. 10. 2026" a jejího
    // harmonogramu soboty 3. 10. (start 10:30). Starší tisková zpráva
    // uváděla neděli 4. 10. — ta už neplatí. (vyhledávání 28. 9. 2026)
    datum: "2026-10-03", overeno: "ok", serie: "L'Etape by Tour de France",
    trasy: [{ nazev: "Hlavní trasa", km: 111, hm: 300 }],
    uzavirky: "plna",
    startovne: "1 990 Kč v předprodeji → 3 690 Kč",
    web: "https://www.letapeczech.cz",
    zdroj: "letapeczech.cz",

    /* ── rozšířená pole ── */
    distanceKm: 111,
    elevationM: 300,
    profile: "flat",  // [uncertain] odvozeno z hm/km = 2.7
    startTime: "10:30",  // [uncertain] z harmonogramu ve výpisu vyhledávání, nenačteno
    startLocation: { city: "Pardubice", country: "CZ" },
    entryFee: "1 990 Kč v předprodeji → 3 690 Kč",
    series: "L'Etape by Tour de France",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.letapeczech.cz/rovinata-etapa-2026/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: {
      nazev: "L'Etape Czech Republic — Flache Etappe",
      region: "Region Pardubice",
      startovne: "1 990 Kč im Vorverkauf → 3 690 Kč",
      trasy: ["Hauptstrecke"],
    },
    it: {
      nazev: "L'Etape Czech Republic — Tappa pianeggiante",
      region: "Regione di Pardubice",
      startovne: "1 990 Kč in prevendita → 3 690 Kč",
      trasy: ["Percorso principale"],
    },
  },
  {
    id: "zadar-2026", nazev: "Zadar Granfondo",
    misto: "Zadar", region: "Zadarska županija", zeme: "HR",
    // 7. ročník se jel v neděli 18. 10. 2026 (516 účastníků). Výsledky jsou
    // vypsané pro trasy 112 km a 56 km, tím je vyřešen dřívější rozpor
    // 56 / 65 km (podstránka "GRANFONDO 65km" na webu pořadatele je starší).
    datum: "2026-10-18", overeno: "ok", serie: null,
    trasy: [
      { nazev: "112 km", km: 112, hm: 1034 },  // [uncertain] hm z granfondoguide.com
      { nazev: "56 km", km: 56, hm: 516 },     // [uncertain] hm z granfondoguide.com
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.zadargranfondo.com",
    zdroj: "znet.hr, granfondodailynews.com (výsledky), granfondoguide.com (trasy)",

    /* ── rozšířená pole ── */
    distanceKm: 112,   // [uncertain] delší ze 2 tras
    elevationM: 1034,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 9.2
    // start i cíl u Falkensteiner Resort Borik
    startLocation: { city: "Zadar", country: "HR" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.granfondoguide.com/Events/Index/8778/zadar-granfondo",  // [uncertain]
    de: { zdroj: "znet.hr, granfondodailynews.com (Ergebnisse), granfondoguide.com (Strecken)" },
    it: { zdroj: "znet.hr, granfondodailynews.com (risultati), granfondoguide.com (percorsi)" },
  },

  // ─── 2027 ────────────────────────────────────────────────────────
  {
    id: "istria-gf-2027", nazev: "UCI Istria Gran Fondo",
    misto: "Umag", region: "Istra", zeme: "HR",
    // sobotu 3. 4. 2027 uvádí oficiální stránka závodu i kalendář série
    // (ucigranfondoworldseries.com) a také coloursofistria.com; jedna věta tam
    // píše "Saturday, 4 April", ale 4. 4. 2027 je neděle, takže jde o překlep
    datum: "2027-04-03", overeno: "ok", serie: "UCI Gran Fondo World Series",
    // Převýšení se mezi zdroji (vesměs z roku 2026) rozchází:
    // 105 km 1 545–1 745 hm, 80 km 1 071–1 254 hm → zatím hm = null.
    // Oficiální stránka píše jednou 105 km, jednou 112 km a 1 745 hm.
    trasy: [
      { nazev: "Medio Fondo", km: 80, hm: null },
      { nazev: "Gran Fondo", km: 105, hm: null },
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://ucigranfondoworldseries.com/en/istria-gran-fondo/",
    zdroj: "ucigranfondoworldseries.com, coloursofistria.com (vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 105,  // [uncertain] delší ze 2 tras
    startLocation: { city: "Umag", country: "HR" },
    registrationDeadline: "2027-04-01",  // online do 1. 4. 2027 dle coloursofistria.com
    series: "UCI Gran Fondo World Series",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "ucigranfondoworldseries.com, coloursofistria.com (Websuche 28. 12. 2026)" },
    it: { zdroj: "ucigranfondoworldseries.com, coloursofistria.com (ricerca web 28. 12. 2026)" },
  },
  {
    id: "krk-2027", nazev: "Krk Granfondo",
    misto: "Punat (Krk)", region: "Primorsko-goranska županija", zeme: "HR",
    // 4. ročník; 17. 4. 2027 potvrzeno uživatelem (28. 12. 2026), odpočet do
    // startu od něj vychází na 17. 4. v 10:00. Stejný den mají registrace
    // a pravidla pořadatele i raceresult.com, na jeho webu je ale místy ještě 24. 4.
    datum: "2027-04-17", overeno: "ok", serie: null,
    trasy: [{ nazev: "82 km", km: 82, hm: 1320 }],  // [uncertain] hm jen z cycloworld.cc
    uzavirky: "nezname",
    // stupeň 70 € je jen na úvodní stránce, ostatní i na stránce registrace
    startovne: "49 € do 31. 12. 2026 → 55 € do 30. 1. 2027 → 59 € do 14. 3. 2027 → 65 € do 5. 4. 2027 → 70 € do 16. 4. 2027 · limit 600",
    web: "https://krkgranfondo.com",
    zdroj: "krkgranfondo.com (vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 82,
    elevationM: 1320,  // [uncertain] jen z cycloworld.cc
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 16.1
    startTime: "10:00",  // [uncertain] z programu ve výpisu vyhledávání
    startLocation: { city: "Punat", country: "HR" },
    entryFee: "49 € do 31. 12. 2026 → 55 € do 30. 1. 2027 → 59 € do 14. 3. 2027 → 65 € do 5. 4. 2027 → 70 € do 16. 4. 2027 · limit 600",
    registrationDeadline: "2027-04-16",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: {
      startovne: "49 € bis 31. 12. 2026 → 55 € bis 30. 1. 2027 → 59 € bis 14. 3. 2027 → 65 € bis 5. 4. 2027 → 70 € bis 16. 4. 2027 · Limit 600",
      zdroj: "krkgranfondo.com (Websuche 28. 12. 2026)",
    },
    it: {
      startovne: "49 € fino al 31. 12. 2026 → 55 € fino al 30. 1. 2027 → 59 € fino al 14. 3. 2027 → 65 € fino al 5. 4. 2027 → 70 € fino al 16. 4. 2027 · limite 600",
      zdroj: "krkgranfondo.com (ricerca web 28. 12. 2026)",
    },
  },
  {
    id: "neusiedlersee-2027", nazev: "Neusiedlersee Radmarathon",
    misto: "Mörbisch am See", region: "Burgenland", zeme: "AT",
    // 35. ročník; v sobotu 24. 4. časovka jednotlivců a dvojic (26 km / 200 hm)
    datum: "2027-04-25", overeno: "ok", serie: null,
    trasy: [
      { nazev: "MINI", km: 60, hm: 300 },
      { nazev: "Radmarathon", km: 125, hm: 600 },
    ],
    uzavirky: "nezname",
    startovne: "80 € (125 km)",
    web: "https://www.neusiedlersee-radmarathon.com",
    zdroj: "neusiedlersee-radmarathon.com (propozice 2027)",

    /* ── rozšířená pole ── */
    distanceKm: 125,
    elevationM: 600,
    profile: "flat",  // [uncertain] odvozeno z hm/km = 4.8
    startTime: "09:00",
    startLocation: { city: "Mörbisch am See", country: "AT" },
    entryFee: "80 € (125 km)",
    registrationDeadline: "2027-04-21",  // online do 23:59, pak dohláška na místě
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.neusiedlersee-radmarathon.com/radmarathon/ausschreibung.html",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: { zdroj: "neusiedlersee-radmarathon.com (Ausschreibung 2027)" },
    it: { zdroj: "neusiedlersee-radmarathon.com (regolamento 2027)" },
  },
  {
    id: "letape-rovinata-2027", nazev: "L'Etape Pardubice",
    misto: "Pardubice", region: "Pardubický kraj", zeme: "CZ",
    // Do roku 2026 "Rovinatá etapa"; pořadatel nově rozlišuje závody podle místa
    // startu. id zůstává kvůli odkazům a přihláškám. Z října se závod přesunul
    // na květen, start je na náměstí Republiky. (vyhledávání 28. 12. 2026)
    datum: "2027-05-08", overeno: "ok",
    serie: "L'Etape by Tour de France",
    // převýšení (a délka dlouhé trasy, "110 až 112 km") jen z orlicky.net
    trasy: [
      { nazev: "Krátká", km: 66, hm: 212 },   // [uncertain] hm
      { nazev: "Dlouhá", km: 110, hm: 450 },  // [uncertain] km i hm
    ],
    uzavirky: "plna",
    // cenu dlouhé trasy výpis registrace neuváděl
    startovne: "2 990 Kč (66 km)",
    web: "https://www.letapeczech.cz",
    zdroj: "letapeczech.cz (registrace), orlicky.net (převýšení), vyhledávání 28. 12. 2026",

    /* ── rozšířená pole ── */
    distanceKm: 110,  // [uncertain]
    elevationM: 450,  // [uncertain]
    profile: "flat",  // [uncertain] odvozeno z hm/km = 4.1
    startTime: "10:30",  // [uncertain] dlouhá trasa ve vlnách do 10:57, krátká od 11:45 (orlicky.net)
    startLocation: { city: "Pardubice", country: "CZ" },
    entryFee: "2 990 Kč (66 km)",
    registrationUrl: "https://www.letapeczech.cz/registrace/krok1/",  // [uncertain] z výpisu vyhledávání, nenačteno
    series: "L'Etape by Tour de France",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.letapeczech.cz/registrace/krok1/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: {
      region: "Region Pardubice",
      zdroj: "letapeczech.cz (Anmeldung), orlicky.net (Höhenmeter), Websuche 28. 12. 2026",
      trasy: ["Kurz", "Lang"],
    },
    it: {
      region: "Regione di Pardubice",
      zdroj: "letapeczech.cz (iscrizioni), orlicky.net (dislivello), ricerca web 28. 12. 2026",
      trasy: ["Corto", "Lungo"],
    },
  },
  {
    id: "imst-2027", nazev: "Imster Radmarathon",
    misto: "Imst", region: "Tirol", zeme: "AT",
    datum: "2027-05-23", overeno: "ok", serie: "Tiroler Rennrad Cup",
    // km/hm dle posledního odjetého ročníku; zdroj: imst.at, radsport-rennrad.de
    trasy: [
      { nazev: "Strecke A", km: 110, hm: 2300 },    // [uncertain]
      { nazev: "Strecke B", km: 90, hm: 1300 },     // [uncertain] zdroj uvádí "ca. 90 km"
      { nazev: "Panoramarunde", km: 70, hm: 700 },  // [uncertain]
    ],
    uzavirky: "nezname",
    startovne: "56 € do 31. 12. 2026 → 80 € v den závodu",
    web: "https://www.imster-radmarathon.at",
    zdroj: "imster-radmarathon.at",

    /* ── rozšířená pole ── */
    distanceKm: 110,   // [uncertain] nejdelší ze 3 tras, ročník 2026
    elevationM: 2300,  // [uncertain] ročník 2026
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 20.9
    startLocation: { city: "Imst", country: "AT" },
    entryFee: "56 € do 31. 12. 2026 → 80 € v den závodu",
    series: "Tiroler Rennrad Cup",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.imster-radmarathon.at",  // [uncertain] zdroj "imster-radmarathon.at" odpovídá doméně webu
    de: { startovne: "56 € bis 31. 12. 2026 → 80 € am Renntag" },
    it: { startovne: "56 € fino al 31. 12. 2026 → 80 € il giorno della gara" },
  },
  {
    id: "carinthia200-2027", nazev: "Carinthia200",
    misto: "Villach", region: "Kärnten", zeme: "AT",
    // zpět v původním květnovém termínu (2026 se kvůli opravám silnice
    // jelo až v září); limit 3 500 startujících
    datum: "2027-05-23", overeno: "ok", serie: null,
    // trasy dle stránky Course Concept, tedy zatím údaje ročníku 2026;
    // pořadatel uvádí, že pro rok 2027 připravuje i střední trasu
    trasy: [
      { nazev: "Carinthia105", km: 105.7, hm: 1304 },  // [uncertain] údaj ročníku 2026
      { nazev: "Carinthia200", km: 197.4, hm: 2731 },  // [uncertain] údaj ročníku 2026
    ],
    uzavirky: "plna",  // pořadatel: plně uzavřené silnice
    startovne: null,
    web: "https://carinthia200.com",
    zdroj: "carinthia200.com (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 197.4,  // [uncertain] delší ze 2 tras
    elevationM: 2731,   // [uncertain] údaj ročníku 2026
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 13.8
    startLocation: { city: "Villach", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://carinthia200.com/en/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: { zdroj: "carinthia200.com (Websuche 21. 10. 2026)" },
    it: { zdroj: "carinthia200.com (ricerca web 21. 10. 2026)" },
  },
  {
    id: "roadstage-oh-2027", nazev: "Road Stage Orlické hory",
    misto: "Deštné v Orlických horách", region: "Královéhradecký kraj", zeme: "CZ",
    // amatérský závod na trati GP Czechia (UCI); měřené úseky Komáří vrch a Šerlich
    datum: "2027-06-05", overeno: "ok", serie: "Road Stage",
    trasy: [
      { nazev: "Stage 69", km: 69, hm: null },  // převýšení zatím nezveřejněno
      { nazev: "Stage 138", km: 138, hm: 2300 },
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://roadstage.cz/orlicke-hory",
    zdroj: "roadstage.cz (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 138,
    elevationM: 2300,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 16.7
    startTime: "11:10",
    startLocation: { city: "Deštné v Orlických horách", country: "CZ" },
    series: "Road Stage",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: {
      region: "Region Hradec Králové",
      zdroj: "roadstage.cz (Websuche 21. 10. 2026)",
    },
    it: {
      region: "Regione di Hradec Králové",
      zdroj: "roadstage.cz (ricerca web 21. 10. 2026)",
    },
  },
  {
    id: "kaernten-2027", nazev: "ARBÖ Kärnten Radmarathon",
    misto: "Bad Kleinkirchheim", region: "Kärnten", zeme: "AT",
    datum: "2027-06-06", overeno: "ok", serie: null,
    // Pozor: prameny se u převýšení rozcházejí (2140 / 2150 / 2236 / 2360 hm).
    // Použito 2140 hm dle nockalmstrasse.at; délka 106 km je napříč zdroji shodná.
    trasy: [
      { nazev: "Nockberge", km: 106, hm: 2140 },     // [uncertain] rozpor mezi zdroji
      { nazev: "2-Seen-Runde", km: 65, hm: null },   // [uncertain] převýšení zdroj neuvádí
    ],
    uzavirky: "nezname",
    startovne: "sleva při brzké registraci · limit 800 startujících",
    web: "https://www.kaernten-radmarathon.at",
    zdroj: "kaernten-radmarathon.at",

    /* ── rozšířená pole ── */
    distanceKm: 106,   // [uncertain] delší ze 2 tras
    elevationM: 2140,  // [uncertain] prameny uvádějí 2140 až 2360 hm
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 20.2
    startLocation: { city: "Bad Kleinkirchheim", country: "AT" },
    entryFee: "sleva při brzké registraci · limit 800 startujících",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.kaernten-radmarathon.at",  // [uncertain] zdroj "kaernten-radmarathon.at" odpovídá doméně webu
    de: { startovne: "Frühbucherrabatt · Limit 800 Starter" },
    it: { startovne: "sconto per iscrizioni anticipate · limite 800 partenti" },
  },
  {
    id: "fichtelberg-2027", nazev: "15. Fichtelberg-Radmarathon",
    misto: "Chemnitz", region: "Sachsen", zeme: "DE",
    // termín z příspěvku pořadatele "Save the Date 2027!"; přihlášky od prosince 2026
    datum: "2027-06-06", overeno: "ok", serie: null,
    trasy: [{ nazev: "Marathon", km: 90, hm: 1900 }],
    uzavirky: "nezname", startovne: null,
    web: "https://fichtelberg-radmarathon.de",
    zdroj: "fichtelberg-radmarathon.de (vyhledávání 28. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 90,
    elevationM: 1900,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 21.1
    startLocation: { city: "Chemnitz", country: "DE" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://fichtelberg-radmarathon.de",  // [uncertain] domovská stránka pořadatele
    de: { zdroj: "fichtelberg-radmarathon.de (Websuche 28. 9. 2026)" },
    it: { zdroj: "fichtelberg-radmarathon.de (ricerca web 28. 9. 2026)" },
  },
  {
    id: "glocknerkoenig-2027", nazev: "Glocknerkönig",
    misto: "Bruck an der Großglocknerstraße", region: "Salzburg", zeme: "AT",
    // 30. ročník; vrchařský závod po Großglockner Hochalpenstraße,
    // přihlášky se mají otevřít v prosinci 2026
    datum: "2027-06-06", overeno: "ok", serie: null,
    trasy: [
      { nazev: "Classic – Fuscher Törl", km: 27.3, hm: 1672 },  // [uncertain] zdroje uvádějí 1 671–1 694 hm
      { nazev: "Ultra – Edelweißspitze", km: 28.9, hm: 1815 },  // [uncertain]
    ],
    uzavirky: "plna",  // [uncertain] silnice zavřená pro provoz cca 7:00–10:30 dle jednoho zdroje
    startovne: null,
    web: "https://www.glocknerkoenig.com",
    zdroj: "glocknerkoenig.com (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 28.9,
    elevationM: 1815,
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 62.8
    startLocation: { city: "Bruck an der Großglocknerstraße", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "glocknerkoenig.com (Websuche 21. 10. 2026)" },
    it: { zdroj: "glocknerkoenig.com (ricerca web 21. 10. 2026)" },
  },
  {
    id: "krakonos-2027", nazev: "Casia Krakonošův cyklomaraton",
    misto: "Krkonoše", region: "Královéhradecký kraj", zeme: "CZ",
    datum: "2027-06-12", overeno: "ok", serie: null,
    // km/hm dle 13. ročníku (13. 6. 2026); zdroje uvádějí hodnoty jako přibližné
    trasy: [
      { nazev: "Hlavní trasa", km: 140, hm: 2300 },  // [uncertain] zdroj uvádí "cca"
      { nazev: "Krátká trasa", km: 90, hm: 1200 },   // [uncertain] zdroj uvádí "cca"
    ],
    uzavirky: "nezname",
    startovne: "1 290 / 1 490 Kč do 31. 12. 2026 → 1 890 / 2 090 Kč",
    web: "https://krakonosuvcyklomaraton.cz",
    zdroj: "krakonosuvcyklomaraton.cz",

    /* ── rozšířená pole ── */
    distanceKm: 140,   // [uncertain] delší ze 2 tras, ročník 2026
    elevationM: 2300,  // [uncertain] ročník 2026
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 16.4
    startTime: "10:00",  // [uncertain] čas startu dlouhé trasy v ročníku 2026
    // start i cíl je u centra UFFO v Trutnově; pole misto zůstává "Krkonoše"
    startLocation: { city: "Trutnov", country: "CZ" },
    entryFee: "1 290 / 1 490 Kč do 31. 12. 2026 → 1 890 / 2 090 Kč",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://krakonosuvcyklomaraton.cz",  // [uncertain] zdroj "krakonosuvcyklomaraton.cz" odpovídá doméně webu
    de: {
      misto: "Riesengebirge",
      region: "Region Hradec Králové",
      startovne: "1 290 / 1 490 Kč bis 31. 12. 2026 → 1 890 / 2 090 Kč",
      trasy: ["Hauptstrecke", "Kurze Strecke"],
    },
    it: {
      misto: "Monti dei Giganti",
      region: "Regione di Hradec Králové",
      startovne: "1 290 / 1 490 Kč fino al 31. 12. 2026 → 1 890 / 2 090 Kč",
      trasy: ["Percorso principale", "Percorso corto"],
    },
  },
  {
    id: "dolomiten-2027", nazev: "Dolomitenradrundfahrt",
    misto: "Lienz", region: "Tirol", zeme: "AT",
    // 39. ročník, současně 12. SuperGiroDolomiti; přihlášky otevřeny
    // 25. 8. 2026. Podle kufsteinerland-radmarathon.at má být od roku 2027
    // součástí Tiroler Rennrad Cupu — nepotvrzeno, proto serie = null.
    datum: "2027-06-13", overeno: "ok", serie: null,
    trasy: [
      { nazev: "Classic", km: 112, hm: 1870 },
      { nazev: "SuperGiroDolomiti", km: 218, hm: 5060 },  // [uncertain] brožura 2025 uvádí 228 km / 5 450 hm
    ],
    uzavirky: "nezname",
    startovne: "85 € do 31. 12. 2026 → 95 € do 31. 5. 2027 → 100 € do 9. 6. 2027 (Classic)",
    web: "https://www.dolomitensport.at/de/events/dolomitenradrundfahrt.html",
    zdroj: "dolomitensport.at (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 218,   // [uncertain] delší ze 2 tras
    elevationM: 5060,  // [uncertain]
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 23.2
    startTime: "09:15",  // start trasy Classic
    startLocation: { city: "Lienz", country: "AT" },
    entryFee: "85 € do 31. 12. 2026 → 95 € do 31. 5. 2027 → 100 € do 9. 6. 2027 (Classic)",
    registrationDeadline: "2027-06-09",  // online do 23:59, pak dohláška na místě (+5 €)
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: {
      startovne: "85 € bis 31. 12. 2026 → 95 € bis 31. 5. 2027 → 100 € bis 9. 6. 2027 (Classic)",
      zdroj: "dolomitensport.at (Websuche 21. 10. 2026)",
    },
    it: {
      startovne: "85 € fino al 31. 12. 2026 → 95 € fino al 31. 5. 2027 → 100 € fino al 9. 6. 2027 (Classic)",
      zdroj: "dolomitensport.at (ricerca web 21. 10. 2026)",
    },
  },
  {
    id: "letape-kopcovita-2027", nazev: "L'Etape Praha",
    misto: "Praha a okolí", region: "Praha", zeme: "CZ",
    // dříve "Kopcovitá etapa"; id zůstává kvůli odkazům a přihláškám
    // termín a ceny z přihlašovací stránky pořadatele (od uživatele, 28. 9. 2026)
    datum: "2027-06-19", overeno: "ok",
    serie: "L'Etape by Tour de France",
    // Délky a převýšení ze stránky pořadatele pro rok 2027 (vyhledávání
    // 28. 12. 2026); start i cíl na Pankráci. Přihlašovací stránka uvádí jen
    // přibližné délky 60, 100 a 130 km.
    trasy: [
      { nazev: "Krátká", km: 68.9, hm: 694 },
      { nazev: "Střední", km: 102.6, hm: 1236 },
      { nazev: "Dlouhá", km: 131.6, hm: 1661 },
    ],
    uzavirky: "plna",
    // ceny k 28. 9. 2026; kapacita krátké trasy 600, dlouhé 800, střední vyprodaná
    startovne: "2 990 Kč (krátká) · 3 890 Kč (střední, vyprodáno) · 4 190 Kč (dlouhá)",
    web: "https://www.letapeczech.cz",
    zdroj: "letapeczech.cz (ceny 28. 9. 2026, trasy z vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 131.6,  // [uncertain] nejdelší ze 3 tras
    elevationM: 1661,  // [uncertain] nejdelší ze 3 tras
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 12.6
    startTime: "11:00",  // [uncertain] dlouhá; střední 12:00, krátká 13:00
    startLocation: { city: "Praha", country: "CZ" },
    entryFee: "2 990 Kč (krátká) · 3 890 Kč (střední, vyprodáno) · 4 190 Kč (dlouhá)",
    series: "L'Etape by Tour de France",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    lastVerified: "2026-09-28",
    sourceUrl: "https://www.letapeczech.cz/l-etape-praha-by-tour-de-france-2027/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: {
      misto: "Prag und Umgebung",
      region: "Prag",
      startovne: "2 990 Kč (kurz) · 3 890 Kč (mittel, ausgebucht) · 4 190 Kč (lang)",
      zdroj: "letapeczech.cz (Preise 28. 9. 2026, Strecken Websuche 28. 12. 2026)",
      trasy: ["Kurz", "Mittel", "Lang"],
    },
    it: {
      misto: "Praga e dintorni",
      region: "Praga",
      startovne: "2 990 Kč (corto) · 3 890 Kč (medio, esaurito) · 4 190 Kč (lungo)",
      zdroj: "letapeczech.cz (quote 28. 9. 2026, percorsi da ricerca web 28. 12. 2026)",
      trasy: ["Corto", "Medio", "Lungo"],
    },
  },
  {
    id: "mondsee-2027", nazev: "Mondsee 5 Seen Radmarathon",
    misto: "Mondsee", region: "Oberösterreich", zeme: "AT",
    // 39. ročník; web opraven — dřívější 5seen-radmarathon.at nemá žádný obsah
    datum: "2027-06-20", overeno: "ok", serie: null,
    // názvy tras dle racetime.pro (Tour A/B/C); km/hm beze změny
    trasy: [
      { nazev: "Tour C – 75 km", km: 75, hm: 400 },
      { nazev: "Tour B – 140 km", km: 140, hm: 1400 },
      { nazev: "Tour A – 200 km", km: 200, hm: 2600 },
    ],
    uzavirky: "nezname",
    // Startovné je stejné pro všechny trasy a roste s počtem přihlášených:
    // 501–1 000 → 90 €, 1 001–1 500 → 100 €, 1 501–2 000 → 120 €,
    // 2 001–2 500 → 140 € (mondsee-radmarathon.com). Aktuálně 140 € a Tour B
    // vyprodaná — podle uživatele z přihlašovací stránky, 28. 9. 2026.
    startovne: "140 € za všechny trasy · 140 km vyprodáno · limit 2 500 startujících",
    web: "https://www.mondsee-radmarathon.com",
    zdroj: "mondsee-radmarathon.com, racetime.pro (28. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 200,  // [uncertain] nejdelší ze 3 změřených tras
    elevationM: 2600,  // [uncertain] nejdelší ze 3 změřených tras
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 13.0
    startTime: "06:30",  // [uncertain] Tour A dle tabulky průjezdních časů na webu pořadatele, ročník neuveden
    startLocation: { city: "Mondsee", country: "AT" },
    entryFee: "140 € za všechny trasy · 140 km vyprodáno · limit 2 500 startujících",
    registrationUrl: "https://events.racetime.pro/de/event/1480",
    registrationDeadline: "2027-06-17",  // [uncertain] racetime.pro: online do 17. 6. 2027 cca 8:00, pokud zbývají místa
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    lastVerified: "2026-09-28",
    sourceUrl: "https://www.mondsee-radmarathon.com",
    de: {
      startovne: "140 € für alle Strecken · 140 km ausverkauft · Limit 2 500 Starter",
      zdroj: "mondsee-radmarathon.com, racetime.pro (28. 9. 2026)",
    },
    it: {
      startovne: "140 € per tutti i percorsi · 140 km esaurito · limite 2 500 partenti",
      zdroj: "mondsee-radmarathon.com, racetime.pro (28. 9. 2026)",
    },
  },
  {
    id: "dreilaendergiro-2027", nazev: "Dreiländergiro",
    misto: "Nauders", region: "Tirol", zeme: "AT",
    // termín potvrzen na dreilaendergiro.at; prodej startovních míst od 1. 10. 2026
    datum: "2027-06-27", overeno: "ok", serie: null,
    // trasa vede přes Rakousko, Itálii a Švýcarsko (Stilfserjoch, Umbrailpass)
    trasy: [
      { nazev: "Strecke A – Stelvio Engadin", km: 168, hm: 3300 },   // [uncertain]
      { nazev: "Strecke B – Stelvio Vinschgau", km: 120, hm: 3000 }, // [uncertain]
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.dreilaendergiro.at",
    zdroj: "dreilaendergiro.at (vyhledávání 28. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 168,   // [uncertain] nejdelší ze 2 tras
    elevationM: 3300,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 19.6
    startLocation: { city: "Nauders", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.dreilaendergiro.at",  // [uncertain] domovská stránka pořadatele
    de: { zdroj: "dreilaendergiro.at (Websuche 28. 9. 2026)" },
    it: { zdroj: "dreilaendergiro.at (ricerca web 28. 9. 2026)" },
  },
  {
    id: "tannheim-2027", nazev: "Rad-Marathon Tannheimer Tal",
    misto: "Tannheimer Tal", region: "Tirol", zeme: "AT",
    datum: "2027-07-04", overeno: "ok", serie: null,
    // km/hm dle rad-marathon.at, kde jsou trasy pojmenované délkou
    trasy: [
      { nazev: "Marathon", km: 214, hm: 3500 },      // [uncertain]
      { nazev: "Strecke 138 km", km: 138, hm: 870 }, // [uncertain]
      { nazev: "Strecke 103 km", km: 103, hm: 760 }, // [uncertain]
      { nazev: "Strecke 66 km", km: 66, hm: 600 },   // [uncertain]
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.rad-marathon.at",
    zdroj: "rad-marathon.at",

    /* ── rozšířená pole ── */
    distanceKm: 214,   // [uncertain] nejdelší ze 4 tras
    elevationM: 3500,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 16.4
    startLocation: { city: "Tannheimer Tal", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.rad-marathon.at",  // [uncertain] zdroj "rad-marathon.at" odpovídá doméně webu
  },
  {
    id: "maratona-2027", nazev: "Maratona dles Dolomites",
    misto: "Alta Badia (La Villa → Corvara)", region: "Jižní Tyrolsko", zeme: "IT",
    // 40. ročník (téma MÜJIGA). Předregistrace do losování skončila
    // 10. 11. 2026, losuje se ve druhé polovině listopadu. Výši startovného
    // uvádějí zdroje různě (165–185 €), proto zde není.
    datum: "2027-07-04", overeno: "ok", serie: null,
    trasy: [
      { nazev: "Sellaronda", km: 55, hm: 1780 },  // [uncertain] hm z discoveryalps.it / dalzero.it
      { nazev: "Medio", km: 106, hm: 3130 },
      { nazev: "Maratona", km: 138, hm: 4230 },
    ],
    uzavirky: "nezname",
    startovne: "předregistrace do losování skončila 10. 11. 2026 · charitativní startovné v prodeji 25. 11. 2026 a 18. 3. 2027",
    web: "https://www.maratona.it",
    zdroj: "maratona.it, sportive.com (vyhledávání 16. 11. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 138,
    elevationM: 4230,
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 30.7
    startLocation: { city: "La Villa", country: "IT" },
    entryFee: "předregistrace do losování skončila 10. 11. 2026 · charitativní startovné v prodeji 25. 11. 2026 a 18. 3. 2027",
    registrationDeadline: "2026-11-10",  // [uncertain] konec předregistrace, ne samotné přihlášky
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: {
      region: "Südtirol",
      startovne: "Voranmeldung zur Verlosung endete am 10. 11. 2026 · Charity-Startplätze im Verkauf am 25. 11. 2026 und 18. 3. 2027",
      zdroj: "maratona.it, sportive.com (Websuche 16. 11. 2026)",
    },
    it: {
      region: "Alto Adige",
      startovne: "preiscrizione al sorteggio chiusa il 10. 11. 2026 · iscrizioni di beneficenza in vendita il 25. 11. 2026 e il 18. 3. 2027",
      zdroj: "maratona.it, sportive.com (ricerca web 16. 11. 2026)",
    },
  },
  {
    id: "wachau-2027", nazev: "Wachau Radmarathon",
    misto: "Mautern an der Donau", region: "Niederösterreich", zeme: "AT",
    datum: "2027-07-18", overeno: "ok", serie: null,
    // zástupné názvy nahrazeny oficiálními; km/hm dle wachau-radmarathon.at
    trasy: [
      { nazev: "Wachau Light Radmarathon", km: 53.2, hm: 463 },      // [uncertain]
      { nazev: "Raiffeisen Power Radmarathon", km: 103.5, hm: 953 }, // [uncertain]
      { nazev: "Krone Champions Radmarathon", km: 200, hm: 3058 },   // [uncertain]
    ],
    uzavirky: "nezname",
    // Ceník dle screenshotu stránky "Preisstaffelung" od uživatele (28. 9. 2026):
    // Early Biker 80 € a Fast Biker 90 € (limitované) vyprodány,
    // Just in Time 105 € do online uzávěrky, Nachnennung 120 €.
    // Ceník nerozlišuje trasy a rok ročníku na něm není uveden.
    startovne: "105 € do online uzávěrky → 120 € na místě (80 / 90 € vyprodáno)",  // [uncertain] ročník
    web: "https://www.wachau-radmarathon.at",
    zdroj: "wachau-radmarathon.at (ceník 28. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 200,   // [uncertain] nejdelší ze 3 tras
    elevationM: 3058,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 15.3
    startLocation: { city: "Mautern an der Donau", country: "AT" },
    entryFee: "105 € do online uzávěrky → 120 € na místě (80 / 90 € vyprodáno)",  // [uncertain] ročník
    registrationUrl: "https://www.wachau-radmarathon.at/en/registration",  // [uncertain] z výpisu vyhledávání, nenačteno
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    lastVerified: "2026-09-28",
    sourceUrl: "https://www.wachau-radmarathon.at",  // [uncertain] zdroj "wachau-radmarathon.at" odpovídá doméně webu
    de: {
      startovne: "105 € bis Online-Anmeldeschluss → 120 € Nachnennung (80 / 90 € ausverkauft)",
      zdroj: "wachau-radmarathon.at (Preisliste 28. 9. 2026)",
    },
    it: {
      startovne: "105 € fino alla chiusura delle iscrizioni online → 120 € iscrizione tardiva (80 / 90 € esauriti)",
      zdroj: "wachau-radmarathon.at (listino prezzi 28. 9. 2026)",
    },
  },
  {
    id: "arber-2027", nazev: "Arber Radmarathon",
    misto: "Regensburg", region: "Bayern", zeme: "DE",
    // 43. ročník; v sobotu 24. 7. Retro-Arber; start na Dultplatz
    datum: "2027-07-25", overeno: "ok", serie: null,
    // km/hm dle stránek tras na arberradmarathon.de; kromě silničních tras
    // jsou i rodinné, MTB a gravel okruhy (zde neuvedeny)
    trasy: [
      { nazev: "Tour C – Bayerwaldrunde", km: 125, hm: 1400 },  // [uncertain] detail trasy uvádí 1 201 hm
      { nazev: "Tour B – Arberrunde", km: 170, hm: 2400 },
      { nazev: "Tour A – Große Arberrunde", km: 250, hm: 3750 },
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.arberradmarathon.de",
    zdroj: "arberradmarathon.de (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 250,
    elevationM: 3750,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 15.0
    startTime: "06:00",  // [uncertain] z kalendáře třetí strany
    startLocation: { city: "Regensburg", country: "DE" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "arberradmarathon.de (Websuche 21. 10. 2026)" },
    it: { zdroj: "arberradmarathon.de (ricerca web 21. 10. 2026)" },
  },
  {
    id: "thayarunde-2027", nazev: "Thayarunde Radmarathon",
    misto: "Waidhofen an der Thaya", region: "Niederösterreich", zeme: "AT",
    // 4. ročník, start a cíl u bývalého nádraží; na sobotu 24. 7. pořadatel
    // chystá doprovodný program. Údaje jsou z jeho stránky, ale přes výpis
    // vyhledávání (28. 12. 2026), přímo ji odsud načíst nešlo.
    datum: "2027-07-25", overeno: "ok", serie: "Austria Top Tour",
    // pořadatel píše u obou tras "ca."; 75 km je v roce 2027 poprvé
    trasy: [
      { nazev: "75 km", km: 75, hm: 800 },
      { nazev: "100 km", km: 100, hm: 1200 },
    ],
    uzavirky: "provoz",  // pořadatel: trať není uzavřená, platí StVO
    // stejné pro obě trasy; 49 € platilo do 8. 11. 2026
    startovne: "59 € do 31. 12. 2026 → 75 € do 31. 5. 2027 → 89 € do 21. 7. 2027 → 99 € při dohlášce",
    web: "https://www.thayarunde.eu/radmarathon/",
    zdroj: "thayarunde.eu (vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 100,
    elevationM: 1200,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 12.0
    startTime: "09:00",
    startLocation: { city: "Waidhofen an der Thaya", country: "AT" },
    entryFee: "59 € do 31. 12. 2026 → 75 € do 31. 5. 2027 → 89 € do 21. 7. 2027 → 99 € při dohlášce",
    registrationDeadline: "2027-07-21",  // online; dohláška do 60 minut před startem
    organizer: "Zukunftsraum Thayaland",
    series: "Austria Top Tour",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.thayarunde.eu/radmarathon/",
    de: {
      startovne: "59 € bis 31. 12. 2026 → 75 € bis 31. 5. 2027 → 89 € bis 21. 7. 2027 → 99 € bei Nachnennung",
      zdroj: "thayarunde.eu (Websuche 28. 12. 2026)",
    },
    it: {
      startovne: "59 € fino al 31. 12. 2026 → 75 € fino al 31. 5. 2027 → 89 € fino al 21. 7. 2027 → 99 € per iscrizione tardiva",
      zdroj: "thayarunde.eu (ricerca web 28. 12. 2026)",
    },
  },
  {
    id: "arlberg-2027", nazev: "Arlberg Giro",
    misto: "St. Anton am Arlberg", region: "Tirol", zeme: "AT",
    // termín z arlberg-giro.com; přihlášky otevřeny 15. 9. 2026,
    // den předtím (30. 7. 2027) se jede St. Anton Night Sprint
    datum: "2027-08-01", overeno: "ok", serie: "Tiroler Rennrad Cup",
    trasy: [{ nazev: "Giro", km: 150, hm: 2500 }],
    uzavirky: "nezname", startovne: null,
    web: "https://arlberg-giro.com",
    zdroj: "arlberg-giro.com (vyhledávání 28. 9. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 150,
    elevationM: 2500,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 16.7
    startLocation: { city: "St. Anton am Arlberg", country: "AT" },
    registrationUrl: "https://arlberg-giro.com/en/registration",  // [uncertain] z výpisu vyhledávání, nenačteno
    series: "Tiroler Rennrad Cup",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://arlberg-giro.com",  // [uncertain] domovská stránka pořadatele
    de: { zdroj: "arlberg-giro.com (Websuche 28. 9. 2026)" },
    it: { zdroj: "arlberg-giro.com (ricerca web 28. 9. 2026)" },
  },
  {
    id: "kufstein-2027", nazev: "Kufsteinerland Radmarathon",
    misto: "Kufstein", region: "Tirol", zeme: "AT",
    // pořadatel uvádí 22. 8. 2027 (i na stránce Tiroler Rennrad Cupu);
    // přihlášky běží od podzimu 2026, startovné roste podle data přihlášení
    datum: "2027-08-22", overeno: "ok",
    serie: "Tiroler Rennrad Cup",
    // km/hm dle 10. ročníku (23. 8. 2026); zdroj: kufsteinerland-radmarathon.at
    trasy: [
      { nazev: "Marathon", km: 120, hm: 1800 },     // [uncertain] zdroj uvádí "ca. 1800 hm"
      { nazev: "Seenrunde", km: 95, hm: 1160 },     // [uncertain]
      { nazev: "Panoramarunde", km: 48, hm: 400 },  // [uncertain]
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.kufsteinerland-radmarathon.at",
    zdroj: "kufsteinerland-radmarathon.at (vyhledávání 16. 11. 2026); trasy dle ročníku 2026",

    /* ── rozšířená pole ── */
    distanceKm: 120,   // [uncertain] nejdelší ze 3 tras, ročník 2026
    elevationM: 1800,  // [uncertain] ročník 2026
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 15.0
    startLocation: { city: "Kufstein", country: "AT" },
    series: "Tiroler Rennrad Cup",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: { zdroj: "kufsteinerland-radmarathon.at (Websuche 16. 11. 2026); Strecken laut Ausgabe 2026" },
    it: { zdroj: "kufsteinerland-radmarathon.at (ricerca web 16. 11. 2026); percorsi secondo l'edizione 2026" },
  },
  {
    id: "oetztaler-2027", nazev: "Ötztaler Radmarathon",
    misto: "Sölden", region: "Tirol", zeme: "AT",
    // soelden.com (pořadatel Ötztal Tourismus): neděle 29. 8. 2027, start 6:30,
    // 4 000 startujících. Startovní místa se losují; termín přihlášek do
    // losování pro rok 2027 zatím zveřejněn není (loni v lednu).
    datum: "2027-08-29", overeno: "ok", serie: null,
    trasy: [{ nazev: "Marathon", km: 227, hm: 5500 }],
    uzavirky: "nezname", startovne: null,
    web: "https://www.oetztaler-radmarathon.com",
    zdroj: "soelden.com (vyhledávání 16. 11. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 227,
    elevationM: 5500,
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 24.2
    startTime: "06:30",
    startLocation: { city: "Sölden", country: "AT" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.soelden.com/en/events-leisure-tips/events/oetztaler-cycle-marathon",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: { zdroj: "soelden.com (Websuche 16. 11. 2026)" },
    it: { zdroj: "soelden.com (ricerca web 16. 11. 2026)" },
  },
  {
    id: "sauwald-2027", nazev: "SauwaldGiro",
    misto: "Sauwald", region: "Oberösterreich", zeme: "AT",
    // termín, trasy, starty i ceny dle sauwaldgiro.at (vyhledávání 28. 12. 2026)
    datum: "2027-08-29", overeno: "ok", serie: null,
    // pořadatel značí trasy jako Strecke A / Strecke B
    trasy: [
      { nazev: "Runde A", km: 105, hm: 1600 },
      { nazev: "Runde B", km: 61, hm: 900 },
    ],
    uzavirky: "nezname",
    // stejné pro obě trasy, podle dne přihlášení a zaplacení
    startovne: "45 € od 1. 4. 2027 → 50 € od 1. 6. 2027 → 55 € od 1. 8. 2027 → 65 € od 24. 8. 2027",
    web: "https://www.sauwaldgiro.at",
    zdroj: "sauwaldgiro.at (vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 105,
    elevationM: 1600,
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 15.2
    startTime: "08:45",  // trasa A; trasa B 9:00
    // pořadatel uvádí jako místo startu St. Roman bei Schärding v Innviertelu
    startLocation: { city: "St. Roman bei Schärding", country: "AT" },
    entryFee: "45 € od 1. 4. 2027 → 50 € od 1. 6. 2027 → 55 € od 1. 8. 2027 → 65 € od 24. 8. 2027",
    registrationDeadline: "2027-08-26",  // online; na místě do 15 minut před startem
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.sauwaldgiro.at",  // [uncertain] domovská stránka pořadatele
    de: {
      startovne: "45 € ab 1. 4. 2027 → 50 € ab 1. 6. 2027 → 55 € ab 1. 8. 2027 → 65 € ab 24. 8. 2027",
      zdroj: "sauwaldgiro.at (Websuche 28. 12. 2026)",
    },
    it: {
      startovne: "45 € dal 1. 4. 2027 → 50 € dal 1. 6. 2027 → 55 € dal 1. 8. 2027 → 65 € dal 24. 8. 2027",
      zdroj: "sauwaldgiro.at (ricerca web 28. 12. 2026)",
    },
  },
  {
    id: "zelenak-2027", nazev: "Tour de Zeleňák",
    misto: "Rumburk", region: "Ústecký kraj", zeme: "CZ",
    // 43. ročník, tradičně první zářijová sobota; přihlášky od 1. 6. 2027
    datum: "2027-09-04", overeno: "ok", serie: null,
    // okruh 54 km / 690 hm, dlouhá trasa = dva okruhy (106 km);
    // převýšení dlouhé trasy pořadatel neuvádí → hm = null
    trasy: [
      { nazev: "Okruh", km: 54, hm: 690 },
      { nazev: "Dva okruhy", km: 106, hm: null },
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.zelenak.cz",
    zdroj: "zelenak.cz (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 106,  // [uncertain] delší ze 2 tras
    profile: "hilly",  // [uncertain] odvozeno z okruhu, hm/km = 12.8
    startLocation: { city: "Rumburk", country: "CZ" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    de: {
      region: "Region Ústí nad Labem",
      zdroj: "zelenak.cz (Websuche 21. 10. 2026)",
      trasy: ["Runde", "Zwei Runden"],
    },
    it: {
      region: "Regione di Ústí nad Labem",
      zdroj: "zelenak.cz (ricerca web 21. 10. 2026)",
      trasy: ["Giro", "Due giri"],
    },
  },
  {
    id: "kitzbuehel-2027", nazev: "Kitzbüheler Radmarathon",
    misto: "Kitzbühel", region: "Tirol", zeme: "AT",
    // termín i začátek přihlášek ("Anmeldung ab 01.12.2026 möglich!") z webu
    // pořadatele; ročník 2026 byl vyprodaný, pořadatel radí přihlásit se brzy
    datum: "2027-09-05", overeno: "ok", serie: null,
    // hlavní trasa končí výjezdem na Kitzbüheler Horn, KRM Kitz cílí ve Vorderstadt
    trasy: [
      { nazev: "Marathon", km: 216, hm: 4600 },  // [uncertain]
      { nazev: "KRM Kitz", km: 209, hm: 3800 },  // [uncertain]
    ],
    uzavirky: "nezname",
    startovne: "přihlášky od 1. 12. 2026 · ročník 2026 byl vyprodaný",
    web: "https://kitzbueheler-radmarathon.at",
    zdroj: "kitzbueheler-radmarathon.at (vyhledávání 16. 11. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 216,   // [uncertain] nejdelší ze 2 tras
    elevationM: 4600,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 21.3
    startLocation: { city: "Kitzbühel", country: "AT" },
    entryFee: "přihlášky od 1. 12. 2026 · ročník 2026 byl vyprodaný",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    registrationUrl: "https://kitzbueheler-radmarathon.at/anmeldung/",  // [uncertain] z výpisu vyhledávání, nenačteno
    resultsUrl: "https://kitzbueheler-radmarathon.at/rennen/ergebnisse/",  // [uncertain] z výpisu vyhledávání, nenačteno
    sourceUrl: "https://www.kitzbuehel.com/events/alle-highlight-veranstaltungen/kitzbueheler-radmarathon/",  // [uncertain]
    de: {
      startovne: "Anmeldung ab 1. 12. 2026 · Ausgabe 2026 war ausverkauft",
      zdroj: "kitzbueheler-radmarathon.at (Websuche 16. 11. 2026)",
    },
    it: {
      startovne: "iscrizioni dal 1. 12. 2026 · edizione 2026 esaurita",
      zdroj: "kitzbueheler-radmarathon.at (ricerca web 16. 11. 2026)",
    },
  },
  {
    id: "kotl-2027", nazev: "King of the Lake",
    misto: "Schörfling am Attersee", region: "Oberösterreich", zeme: "AT",
    // pořadatel uvádí termín i 28. 12. 2026 jen jako předběžný
    // ("voraussichtlich 18.09.2027", obvykle 3. sobota v září)
    datum: "2027-09-18", overeno: "check", serie: null,
    // časovka jednotlivců kolem Attersee, start po jednom
    trasy: [{ nazev: "Okruh kolem Attersee", km: 47.2, hm: 280 }],  // [uncertain]
    uzavirky: "plna",  // [uncertain] dle spoferan.com je silnice kolem jezera zcela uzavřená
    startovne: null,
    web: "https://www.kotl.at",
    zdroj: "kotl.at (předběžný termín, stav 28. 12. 2026), spoferan.com (trasa)",

    /* ── rozšířená pole ── */
    distanceKm: 47.2,  // [uncertain]
    elevationM: 280,   // [uncertain]
    profile: "flat",   // [uncertain] odvozeno z hm/km = 5.9
    startTime: "13:00",  // [uncertain] první start v ročníku 2026
    startLocation: { city: "Schörfling am Attersee", country: "AT" },
    status: "provisional",  // [uncertain] odvozeno z overeno="check"
    sourceUrl: "https://www.kotl.at",  // [uncertain] domovská stránka pořadatele
    format: "time-trial",
    de: {
      zdroj: "kotl.at (vorläufiger Termin, Stand 28. 12. 2026), spoferan.com (Strecke)",
      trasy: ["Runde um den Attersee"],
    },
    it: {
      zdroj: "kotl.at (data provvisoria, al 28. 12. 2026), spoferan.com (percorso)",
      trasy: ["Giro dell'Attersee"],
    },
  },
  {
    id: "letape-prachatice-2027", nazev: "L'Etape Prachatice",
    misto: "Prachatice", region: "Jihočeský kraj", zeme: "CZ",
    // úterý, státní svátek; start na Velkém náměstí, cíl u rozhledny na Libíně
    datum: "2027-09-28", overeno: "ok", serie: "L'Etape by Tour de France",
    // časovka jednotlivců, start po jednom
    trasy: [{ nazev: "Horská časovka", km: 18, hm: 631 }],
    uzavirky: "plna",  // [uncertain] tisk to píše o celé sérii 2027, ne zvlášť o Prachaticích
    startovne: "1 490 Kč · limit 500 startujících",
    web: "https://www.letapeczech.cz",
    zdroj: "letapeczech.cz (vyhledávání 28. 12. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 18,
    elevationM: 631,
    profile: "mountain",  // [uncertain] odvozeno z hm/km = 35.1
    startLocation: { city: "Prachatice", country: "CZ" },
    entryFee: "1 490 Kč · limit 500 startujících",
    registrationUrl: "https://www.letapeczech.cz/registrace/krok1/",  // [uncertain] z výpisu vyhledávání, nenačteno
    series: "L'Etape by Tour de France",
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.letapeczech.cz/registrace/krok1/",  // [uncertain] z výpisu vyhledávání, nenačteno
    format: "time-trial",
    de: {
      region: "Südböhmen",
      startovne: "1 490 Kč · Limit 500 Starter",
      zdroj: "letapeczech.cz (Websuche 28. 12. 2026)",
      trasy: ["Bergzeitfahren"],
    },
    it: {
      region: "Boemia Meridionale",
      startovne: "1 490 Kč · limite 500 partenti",
      zdroj: "letapeczech.cz (ricerca web 28. 12. 2026)",
      trasy: ["Cronoscalata"],
    },
  },
  {
    id: "istria300-2027", nazev: "Istria300",
    misto: "Poreč", region: "Istra", zeme: "HR",
    // 7. ročník; přihlášky otevřeny 4. 10. 2026, limit 1 000 startujících
    datum: "2027-10-02", overeno: "ok", serie: null,
    // Pořadatel: trasy se každý rok mění, názvy zůstávají — Istria155 se
    // může lišit o ±20 % (v minulosti měřila 168 km). Převýšení kratších
    // tras pro rok 2027 zatím nezveřejněno, proto hm = null.
    trasy: [
      { nazev: "Istria155", km: 155, hm: null },   // [uncertain] nominální délka dle názvu
      { nazev: "Istria235", km: 235, hm: null },   // [uncertain] nominální délka dle názvu
      { nazev: "Istria300", km: 302, hm: 5300 },   // [uncertain] „cca“ dle stránky trasy
    ],
    uzavirky: "plna",  // pořadatel: plně uzavřené silnice
    startovne: null,
    web: "https://www.istria300.com",
    zdroj: "istria300.com (vyhledávání 21. 10. 2026)",

    /* ── rozšířená pole ── */
    distanceKm: 302,   // [uncertain] nejdelší ze 3 tras
    elevationM: 5300,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 17.5
    startLocation: { city: "Poreč", country: "HR" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.istria300.com/i300/course-concept/istria300/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: { zdroj: "istria300.com (Websuche 21. 10. 2026)" },
    it: { zdroj: "istria300.com (ricerca web 21. 10. 2026)" },
  },
  {
    id: "zadar-2027", nazev: "Zadar Granfondo",
    misto: "Zadar", region: "Zadarska županija", zeme: "HR",
    // 8. ročník: stránka přihlášek pořadatele uvádí "17. listopada 2027"
    // (chorvatsky listopad = říjen); granfondoguide.com má termín jako
    // potvrzený, přihlášky od 20. 10. 2026. Limit 600 účastníků.
    datum: "2027-10-17", overeno: "ok", serie: null,
    // trasy dle ročníku 2026 (výsledky byly vypsané pro 112 a 56 km)
    trasy: [
      { nazev: "112 km", km: 112, hm: 1034 },  // [uncertain] údaj ročníku 2026
      { nazev: "56 km", km: 56, hm: 516 },     // [uncertain] údaj ročníku 2026
    ],
    uzavirky: "nezname", startovne: null,
    web: "https://www.zadargranfondo.com",
    zdroj: "zadargranfondo.com (vyhledávání 16. 11. 2026); trasy dle ročníku 2026",

    /* ── rozšířená pole ── */
    distanceKm: 112,   // [uncertain] delší ze 2 tras
    elevationM: 1034,  // [uncertain]
    profile: "hilly",  // [uncertain] odvozeno z hm/km = 9.2
    // start i cíl u Falkensteiner Resort Borik
    startLocation: { city: "Zadar", country: "HR" },
    status: "confirmed",  // [uncertain] odvozeno z overeno="ok"
    sourceUrl: "https://www.zadargranfondo.com/hr/registriraj-se-zadargranfondo/",  // [uncertain] z výpisu vyhledávání, nenačteno
    de: { zdroj: "zadargranfondo.com (Websuche 16. 11. 2026); Strecken laut Ausgabe 2026" },
    it: { zdroj: "zadargranfondo.com (ricerca web 16. 11. 2026); percorsi secondo l'edizione 2026" },
  },
];

/* Kontrola dat běží jen ve vývoji — v produkčním buildu je podmínka
   staticky nepravdivá, takže se validace do bundlu nezabalí. */
if (import.meta.env.DEV) {
  vypisKontrolu(ZAVODY, CCS);
}
