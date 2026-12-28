import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Zavod } from "../types";
import { ZAVODY } from "../data/zavody";
import { klicMesice, kratkyNazev, poMesicich, porovnejZavody, poVikendech } from "../ui";
import { TEXTY, TextyContext, lokalizujZavod } from "../i18n";
import { mesiceOsy } from "../pohori";
import { posunNa, skocNa, useSiroky } from "../rozmery";
import {
  PLATNY_KLIC,
  PRIHLASKY_ZAPNUTE,
  dnesniDatum,
  jeBudouci,
  nactiKlic,
  osobniOdkaz,
  stahniPrihlasky,
  ulozKlic,
  zapomenKlic,
  type Ja,
  type Odvoz,
  type Prihlaska,
  type StavOsoby,
} from "../prihlasky";
import { DetailNadpis, Poznamky } from "./Detail";
import { FormularPrihlasky } from "./FormularPrihlasky";
import { Hlavicka } from "./Hlavicka";
import { HoryTras } from "./HoryTras";
import { ObrazTras } from "./ObrazTras";
import { Pohori } from "./Pohori";
import { RadekDatum } from "./Radek";
import { Silnice } from "./Silnice";
import { Sloupec, doSloupce } from "./Sloupec";
import { Vlajka } from "./Vlajka";

/* Stránka „Wer fährt mit?", jen německy. Stejné pohoří a stejný seznam jako
   v kalendáři, jen barvu tu mají hory, na které už někdo jede. U vybraného
   závodu jsou přihlášení lidé a odtud se otevírá formulář: na širokém
   displeji ve sloupci vedle seznamu, na užším přímo pod řádkem. */

const DE = TEXTY.de;

const ODVOZ: Record<Odvoz, string> = {
  nabizi: "Bietet eine Mitfahrt an",
  hleda: "Sucht eine Mitfahrt",
  vyreseno: "Anreise geklärt",
};

const STAV_OSOBY: Record<StavOsoby, string> = {
  ceka:
    "Du wartest noch auf die Freigabe. Danach sind deine Anmeldungen und alle " +
    "Änderungen sofort für alle sichtbar.",
  schvaleno: "Deine Anmeldungen und Änderungen sind sofort für alle sichtbar.",
  zamitnuto: "Du bist nicht freigegeben, deine Anmeldungen werden nicht veröffentlicht.",
};

const PO_ULOZENI: Record<StavOsoby, string> = {
  ceka:
    "Deine Anmeldung ist gespeichert. Für alle sichtbar wird sie, sobald du " +
    "einmal freigegeben bist.",
  schvaleno: "Deine Anmeldung ist gespeichert und schon für alle sichtbar.",
  zamitnuto: "Deine Anmeldung ist gespeichert, wird aber nicht veröffentlicht.",
};

type Stav = "vypnuto" | "nacitam" | "hotovo" | "chyba";

type Filtr = "vse" | "s" | "moje";

const FILTRY: [Filtr, string][] = [
  ["vse", "Alle Rennen"],
  ["s", "Mit Anmeldungen"],
  ["moje", "Meine"],
];

/** Přihlášený u závodu. `skryty` = přihláška, kterou zatím vidí jen její autor. */
interface Clovek extends Prihlaska {
  jsemTo: boolean;
  skryty: boolean;
}

type Hlaseni =
  | { typ: "ulozeno"; stav: StavOsoby; klic: string | null; nova: boolean }
  | { typ: "smazano" };

const sezonaZavodu = (z: Zavod) => klicMesice(z).slice(0, 4);

export function Prihlasky({ cil }: { cil: { zavod: string | null; klic: string | null } }) {
  const siroky = useSiroky();
  const dnes = dnesniDatum();
  const [klic, setKlic] = useState<string | null>(() =>
    cil.klic && PLATNY_KLIC.test(cil.klic) ? cil.klic : nactiKlic(),
  );
  const [stav, setStav] = useState<Stav>(PRIHLASKY_ZAPNUTE ? "nacitam" : "vypnuto");
  const [verejne, setVerejne] = useState<Prihlaska[]>([]);
  const [ja, setJa] = useState<Ja | null>(null);
  const [chyba, setChyba] = useState("");
  const [pokus, setPokus] = useState(0);
  const [otevreny, setOtevreny] = useState<string | null>(cil.zavod);
  const [formular, setFormular] = useState(false);
  const [hlaseni, setHlaseni] = useState<Hlaseni | null>(null);
  const [filtr, setFiltr] = useState<Filtr>("vse");
  const nacteno = stav === "hotovo";

  /* ── závody, které se teprve pojedou ─────────────────────────────── */

  const zavody = useMemo(
    () =>
      ZAVODY.filter((z) => jeBudouci(z, dnes))
        .map((z) => lokalizujZavod(z, "de"))
        .sort(porovnejZavody),
    [dnes],
  );
  const sezony = [...new Set(zavody.map(sezonaZavodu))];
  const [zvolenaSezona, setSezona] = useState<string | null>(null);
  const sezona = zvolenaSezona ?? sezony[0];
  const vSezone = useMemo(
    () => zavody.filter((z) => sezonaZavodu(z) === sezona),
    [zavody, sezona],
  );
  const osa = useMemo(() => mesiceOsy(vSezone), [vSezone]);

  /* ── adresa: osobní odkaz a cílový závod ─────────────────────────── */

  // klíč z osobního odkazu si zapamatovat a z adresního řádku uklidit
  useEffect(() => {
    if (!cil.klic) return;
    if (PLATNY_KLIC.test(cil.klic)) {
      ulozKlic(cil.klic);
      setKlic(cil.klic);
    }
    zapisAdresu(null);
  }, [cil]);

  useEffect(() => {
    const zavod = zavody.find((z) => z.id === cil.zavod);
    if (!zavod) return;
    setSezona(sezonaZavodu(zavod));
    setFiltr("vse"); // musí být vidět, i když na něj zatím nikdo nejede
    setOtevreny(zavod.id);
    setFormular(false);
    setHlaseni(null);
    const radek = `mitfahren-${zavod.id}`;
    requestAnimationFrame(() => (nacteno ? posunNa(radek) : skocNa(radek)));
  }, [cil, zavody]);

  // načtené přihlášky řádky trochu posunou; cílový se srovná, dokud je na očích
  useEffect(() => {
    if (!nacteno || !cil.zavod) return;
    const radek = document.getElementById(`mitfahren-${cil.zavod}`);
    if (radek && Math.abs(radek.getBoundingClientRect().top) < window.innerHeight) {
      radek.scrollIntoView();
    }
  }, [nacteno]);

  /* ── přihlášky ───────────────────────────────────────────────────── */

  useEffect(() => {
    if (!PRIHLASKY_ZAPNUTE) return;
    let zruseno = false;
    // obnova po uložení nemá schovat seznam, jen ho tiše vyměnit
    setStav((s) => (s === "hotovo" ? s : "nacitam"));
    stahniPrihlasky(klic)
      .then((data) => {
        if (zruseno) return;
        setVerejne(data.verejne);
        setJa(data.ja);
        setStav("hotovo");
      })
      .catch((e: unknown) => {
        if (zruseno) return;
        setChyba(e instanceof Error ? e.message : String(e));
        setStav("chyba");
      });
    return () => {
      zruseno = true;
    };
  }, [klic, pokus]);

  const moje = useMemo(() => new Map((ja?.prihlasky ?? []).map((p) => [p.zavodId, p])), [ja]);

  const lide = useMemo(() => {
    const podleZavodu = new Map<string, Clovek[]>();
    const pridej = (c: Clovek) =>
      podleZavodu.set(c.zavodId, [...(podleZavodu.get(c.zavodId) ?? []), c]);
    const schvaleny = ja?.stav === "schvaleno";
    for (const ucast of ["jede", "mozna"]) {
      for (const p of verejne.filter((v) => v.ucast === ucast)) {
        pridej({ ...p, jsemTo: schvaleny && p.jmeno === ja.jmeno, skryty: false });
      }
    }
    // přihlášku neschválené osoby vidí jen ona sama
    if (ja && !schvaleny) {
      for (const p of moje.values()) {
        pridej({ ...p, jmeno: ja.jmeno, jsemTo: true, skryty: true });
      }
    }
    return podleZavodu;
  }, [verejne, ja, moje]);

  // přihlášky k závodu, který z kalendáře zmizel; k odjetým se neukazují
  const neprirazene = verejne.filter((p) => !ZAVODY.some((z) => z.id === p.zavodId));

  function poUlozeni(vysledek: { klic: string | null; stav: StavOsoby }) {
    zavriFormular("hlaseni");
    setHlaseni({ typ: "ulozeno", ...vysledek, nova: !ja });
    if (vysledek.klic && vysledek.klic !== klic) {
      ulozKlic(vysledek.klic);
      setKlic(vysledek.klic); // změna klíče sama spustí nové načtení
    } else {
      setPokus((n) => n + 1);
    }
  }

  function poSmazani() {
    zavriFormular("hlaseni");
    setHlaseni({ typ: "smazano" });
    setPokus((n) => n + 1);
  }

  function zapomen() {
    const potvrzeno = window.confirm(
      "Ohne deinen persönlichen Link kannst du deine Anmeldungen danach nicht mehr ändern. Trotzdem auf diesem Gerät abmelden?",
    );
    if (!potvrzeno) return;
    zapomenKlic();
    setKlic(null);
    setJa(null);
    setFormular(false);
    setHlaseni(null);
  }

  /* ── výběr ───────────────────────────────────────────────────────── */

  const maLidi = (z: Zavod) => lide.has(z.id);
  const vyber: Record<Filtr, Zavod[]> = {
    vse: vSezone,
    s: vSezone.filter(maLidi),
    moje: vSezone.filter((z) => moje.has(z.id)),
  };
  // po smazání poslední vlastní přihlášky filtr „Meine" zmizí
  const platnyFiltr = vyber[filtr].length > 0 ? filtr : "vse";
  const vybrane = vyber[platnyFiltr];
  const mesice = poMesicich(vybrane);

  /* Vedle seznamu je vždycky nějaký závod: vybraný, jinak nejbližší, na který
     už někdo jede, jinak prostě nejbližší. */
  const vychozi = siroky && nacteno ? (vybrane.find(maLidi) ?? vybrane[0]) : undefined;
  const vybrany = vybrane.find((z) => z.id === otevreny) ?? vychozi;

  function otevri(id: string | null) {
    setOtevreny(id);
    setFormular(false);
    setHlaseni(null);
    zapisAdresu(id);
  }

  function otevriFormular(id: string) {
    setOtevreny(id);
    setHlaseni(null);
    setFormular(true);
    zaostri("formular");
    kRadku(id);
  }

  /** Fokus dostane zpráva o výsledku, po zrušení zase tlačítko formuláře. */
  function zavriFormular(fokus: "hlaseni" | "prihlasit") {
    setFormular(false);
    zaostri(fokus);
    if (vybrany) kRadku(vybrany.id);
  }

  /** Pod řádkem je formulář o hodně delší než seznam lidí, proto se po
      otevření i zavření srovná poloha. Sloupec se posouvá sám. */
  function kRadku(id: string) {
    if (!siroky) requestAnimationFrame(() => posunNa(`mitfahren-${id}`));
  }

  const vzhled = useCallback((z: Zavod) => (lide.has(z.id) ? "plna" : "prazdna"), [lide]);
  const popisek = useCallback(
    (z: Zavod) => {
      const jede = lide.get(z.id);
      return jede ? [kratkyNazev(z), kratkaJmena(jede)] : [kratkyNazev(z)];
    },
    [lide],
  );

  /** Lidé u vybraného závodu, nebo místo nich formulář. */
  function obsah(z: Zavod) {
    if (!nacteno) return <p className="lide-prazdno">Anmeldungen werden geladen …</p>;
    if (formular) {
      return (
        <FormularPrihlasky
          key={z.id}
          zavod={z}
          moje={moje.get(z.id)}
          ja={ja}
          klic={klic}
          zavri={() => zavriFormular("prihlasit")}
          poUlozeni={poUlozeni}
          poSmazani={poSmazani}
        />
      );
    }
    const jede = lide.get(z.id) ?? [];
    return (
      <>
        {hlaseni && <HlaseniPoOdeslani hlaseni={hlaseni} />}
        {jede.length > 0 ? (
          <ul className="lide">
            {jede.map((c, i) => (
              <Ucastnik key={i} clovek={c} />
            ))}
          </ul>
        ) : (
          !hlaseni && <p className="lide-prazdno">Hier fährt noch niemand mit.</p>
        )}
        <div className="detail-akce">
          <button className="tlacitko" id="prihlasit" onClick={() => otevriFormular(z.id)}>
            {moje.has(z.id) ? "Anmeldung ändern" : "Ich fahre mit"}
          </button>
          <a className="tlacitko tlacitko--obrys" href={`#zavod/${z.id}`}>
            Im Kalender ansehen
          </a>
        </div>
      </>
    );
  }

  return (
    <TextyContext.Provider value={DE}>
      <Pohori
        key={sezona}
        zavody={vSezone}
        mesice={osa}
        dnes={dnes}
        vybrany={vybrany?.id ?? null}
        vzhled={vzhled}
        popisek={popisek}
        odkaz={(z) => `#mitfahren/${z.id}`}
      >
        <Hlavicka stranka="prihlasky" />
        <div className="titul titul--prihlasky">
          <h1 data-prekazka>Wer fährt mit?</h1>
          <div className="uvod" data-prekazka>
            <p>
              Such dir ein Rennen aus und trag dich ein, fix oder vielleicht. So wissen die
              anderen, wer kommt, wie schnell ihr fahrt und wo im Auto noch Platz ist.
            </p>
            <p>Ein Berg bekommt Farbe, sobald jemand mitfährt.</p>
          </div>
          <div className="sezony" role="group" aria-label={DE.vyberSezony} data-prekazka>
            {sezony.length > 1
              ? sezony.map((s) => (
                  <button key={s} aria-pressed={sezona === s} onClick={() => setSezona(s)}>
                    {s}
                  </button>
                ))
              : sezona}
          </div>
        </div>
      </Pohori>
      <Silnice mesice={osa} dnes={dnes} sObsahem={mesice.map(([k]) => k)} />

      <div className="sirka stranka">
        {stav === "vypnuto" && (
          <p className="prazdno">
            Die Anmeldung ist noch nicht freigeschaltet. Schau bald wieder vorbei.
          </p>
        )}

        {stav === "chyba" && (
          <div className="prazdno" role="alert">
            <p>Die Anmeldungen konnten nicht geladen werden. Prüf deine Verbindung.</p>
            <p className="tlumene">{chyba}</p>
            <button className="tlacitko" onClick={() => setPokus((n) => n + 1)}>
              Noch einmal versuchen
            </button>
          </div>
        )}

        {(stav === "nacitam" || nacteno) && (
          <>
            <search className="filtr">
              {!nacteno ? (
                <p className="filtr-text" role="status">
                  Anmeldungen werden geladen …
                </p>
              ) : lide.size === 0 ? (
                <p className="filtr-text">Noch ist niemand eingetragen. Mach den Anfang.</p>
              ) : (
                <div className="volby" role="group" aria-label={DE.vyberPohledu}>
                  {FILTRY.filter(([hodnota]) => hodnota === "vse" || vyber[hodnota].length > 0).map(
                    ([hodnota, popis]) => (
                      <button
                        key={hodnota}
                        aria-pressed={platnyFiltr === hodnota}
                        onClick={() => setFiltr(hodnota)}
                      >
                        {popis} <small>{vyber[hodnota].length}</small>
                      </button>
                    ),
                  )}
                </div>
              )}
              {nacteno && <Prehled zavody={vSezone} verejne={verejne} />}
            </search>

            {ja && klic && <MujPruh ja={ja} klic={klic} zapomen={zapomen} />}

            <div className="rozlozeni">
              <main>
                {vSezone.length === 0 && (
                  <p className="prazdno">
                    Gerade steht kein Rennen an. Sobald die nächste Saison im Kalender ist,
                    kannst du dich hier wieder eintragen.
                  </p>
                )}
                {mesice.map(([klicMes, zavodyMesice]) => (
                  <section key={klicMes} id={`mesic-${klicMes}`} className="mesic">
                    <h2>
                      {DE.mesice[Number(klicMes.slice(5)) - 1]}{" "}
                      <small>{DE.pocetZavodu(zavodyMesice.length)}</small>
                    </h2>
                    {poVikendech(zavodyMesice).map((vikend) => (
                      <ul key={vikend[0].id} className="vikend">
                        {vikend.map((z, i) => {
                          const jeVybrany = vybrany?.id === z.id;
                          return (
                            <RadekSLidmi
                              key={z.id}
                              zavod={z}
                              lide={lide.get(z.id) ?? []}
                              sDatem={i === 0 || vikend[i - 1].datum !== z.datum}
                              vybrany={jeVybrany}
                              siroky={siroky}
                              naKlik={(klik) => {
                                otevri(!siroky && jeVybrany ? null : z.id);
                                if (siroky) doSloupce(klik);
                              }}
                            >
                              {!siroky && jeVybrany && (
                                <div className="detail">
                                  <Poznamky zavod={z} vDetailu />
                                  {obsah(z)}
                                </div>
                              )}
                            </RadekSLidmi>
                          );
                        })}
                      </ul>
                    ))}
                  </section>
                ))}

                {neprirazene.length > 0 && platnyFiltr !== "moje" && (
                  <section className="mesic">
                    <h2>Weitere Anmeldungen</h2>
                    <ul className="lide">
                      {neprirazene.map((p, i) => (
                        <Ucastnik key={i} clovek={{ ...p, jsemTo: false, skryty: false }} sZavodem />
                      ))}
                    </ul>
                  </section>
                )}
              </main>

              {siroky && vybrany && (
                <Sloupec obsah={vybrany.id + formular}>
                  <div className="detail detail--sloupec">
                    {!formular && <ObrazTras trasy={vybrany.trasy} />}
                    <DetailNadpis zavod={vybrany} />
                    {obsah(vybrany)}
                  </div>
                </Sloupec>
              )}

              <footer className="paticka">
                <p>
                  Dein Name und deine Angaben sind öffentlich, sobald du einmal freigegeben
                  bist. Gib nur an, was alle sehen dürfen, Vorname und Initial reichen.
                </p>
                <p>
                  Das hier ist keine Anmeldung beim Veranstalter. Die machst du auf der
                  Website des Rennens.
                </p>
                <p>{DE.stupne}</p>
              </footer>
            </div>
          </>
        )}
      </div>
    </TextyContext.Provider>
  );
}

/* ── pomocné ──────────────────────────────────────────────────────────── */

/** Vybraný závod do adresy, ať se dá poslat dál; stránku to nepřenačte. */
function zapisAdresu(zavod: string | null) {
  const zaklad = window.location.pathname + window.location.search;
  window.history.replaceState(null, "", `${zaklad}#mitfahren${zavod ? `/${zavod}` : ""}`);
}

/** Klávesnice a čtečka pokračují v tom, co se právě objevilo. */
function zaostri(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));
}

const sVyhradou = (c: Clovek) => (c.ucast === "mozna" ? `vielleicht ${c.jmeno}` : c.jmeno);

/** Jména do popisku hory: všechna, dokud se vejdou, jinak první a počet. */
function kratkaJmena(lide: Clovek[]): string {
  const vsechna = lide.map(sVyhradou).join(", ");
  if (vsechna.length <= 36) return vsechna;
  const prvni = sVyhradou(lide[0]);
  const zbytek = lide.length > 1 ? ` und ${lide.length - 1} mehr` : "";
  return (prvni.length > 24 ? `${prvni.slice(0, 23)}…` : prvni) + zbytek;
}

/* ── části stránky ────────────────────────────────────────────────────── */

/** Kolik lidí jede a jak je to s auty, jednou větou; počítá jen závody sezóny. */
function Prehled({ zavody, verejne }: { zavody: Zavod[]; verejne: Prihlaska[] }) {
  const id = new Set(zavody.map((z) => z.id));
  const p = verejne.filter((v) => id.has(v.zavodId));
  const pocet = (podminka: (v: Prihlaska) => boolean) => p.filter(podminka).length;
  const nabizi = pocet((v) => v.odvoz === "nabizi");
  const hleda = pocet((v) => v.odvoz === "hleda");
  const casti: [number, string][] = [
    [pocet((v) => v.ucast === "jede"), "fix dabei"],
    [pocet((v) => v.ucast === "mozna"), "vielleicht"],
    [nabizi, nabizi === 1 ? "bietet eine Mitfahrt an" : "bieten eine Mitfahrt an"],
    [hleda, hleda === 1 ? "sucht eine Mitfahrt" : "suchen eine Mitfahrt"],
  ];
  const veta = casti
    .filter(([n]) => n > 0)
    .map(([n, co]) => `${n} ${co}`)
    .join(", ");
  return veta ? <p className="filtr-text">{veta}</p> : null;
}

function MujPruh({ ja, klic, zapomen }: { ja: Ja; klic: string; zapomen: () => void }) {
  const [sOdkazem, setSOdkazem] = useState(false);
  return (
    <section className="ja" aria-label="Deine Anmeldungen">
      <p>
        Angemeldet als <strong>{ja.jmeno}</strong>
        <br />
        {STAV_OSOBY[ja.stav]}
      </p>
      <div className="ja-akce">
        <button
          className="odkaz"
          aria-expanded={sOdkazem}
          onClick={() => setSOdkazem(!sOdkazem)}
        >
          Persönlicher Link
        </button>
        <button className="odkaz" onClick={zapomen}>
          Auf diesem Gerät abmelden
        </button>
      </div>
      {sOdkazem && <OsobniOdkaz klic={klic} />}
    </section>
  );
}

function OsobniOdkaz({ klic }: { klic: string }) {
  const [zkopirovano, setZkopirovano] = useState(false);
  const odkaz = osobniOdkaz(klic);

  function kopirovat() {
    navigator.clipboard
      ?.writeText(odkaz)
      .then(() => setZkopirovano(true))
      .catch(() => document.getElementById("osobni-odkaz")?.focus());
  }

  return (
    <div className="osobni-odkaz">
      <label htmlFor="osobni-odkaz">
        Mit diesem Link änderst du deine Anmeldungen auch auf einem anderen Gerät. Gib ihn
        nicht weiter.
      </label>
      <input id="osobni-odkaz" readOnly value={odkaz} onFocus={(e) => e.target.select()} />
      <button className="tlacitko" onClick={kopirovat}>
        {zkopirovano ? "Kopiert" : "Kopieren"}
      </button>
    </div>
  );
}

function HlaseniPoOdeslani({ hlaseni }: { hlaseni: Hlaseni }) {
  return (
    <div className="hlaseni" id="hlaseni" tabIndex={-1} role="status">
      {hlaseni.typ === "smazano" ? (
        <p>Deine Anmeldung für dieses Rennen ist gelöscht.</p>
      ) : (
        <>
          <p>
            <strong>Danke!</strong> {PO_ULOZENI[hlaseni.stav]}
          </p>
          {hlaseni.nova && hlaseni.klic && <OsobniOdkaz klic={hlaseni.klic} />}
        </>
      )}
    </div>
  );
}

interface PropsRadku {
  zavod: Zavod;
  lide: Clovek[];
  sDatem: boolean;
  vybrany: boolean;
  siroky: boolean;
  naKlik: (klik: { detail: number }) => void;
  children?: ReactNode;
}

function RadekSLidmi({ zavod, lide, sDatem, vybrany, siroky, naKlik, children }: PropsRadku) {
  const jmena = (ucast: Prihlaska["ucast"]) =>
    lide
      .filter((c) => c.ucast === ucast)
      .map((c) => c.jmeno + (c.jsemTo ? " (du)" : ""))
      .join(", ");
  const [jede, mozna] = [jmena("jede"), jmena("mozna")];
  return (
    <li
      className={
        "radek" +
        (vybrany ? " radek--vybrany" : "") +
        (lide.length === 0 ? " radek--bez-lidi" : "")
      }
      id={`mitfahren-${zavod.id}`}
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
          </span>
        </span>
        <HoryTras trasy={zavod.trasy} />
        <span className="radek-lide">
          {jede && <strong>{jede}</strong>}
          {mozna && <span>vielleicht {mozna}</span>}
          {lide.length === 0 && <span className="jen-ctecka">noch niemand</span>}
        </span>
      </button>
      {children}
    </li>
  );
}

function Ucastnik({ clovek: c, sZavodem = false }: { clovek: Clovek; sZavodem?: boolean }) {
  const jizda = [sZavodem && c.zavod, c.trasa, c.tempo].filter(Boolean).join(", ");
  return (
    <li>
      <p>
        <strong>{c.jmeno}</strong>
        {c.jsemTo && " (du)"}
        {c.ucast === "mozna" && ", vielleicht"}
      </p>
      {jizda && <p>{jizda}</p>}
      {c.odvoz && <p>{ODVOZ[c.odvoz]}</p>}
      {c.komentar && <p className="lide-komentar">{c.komentar}</p>}
      {c.skryty && <p className="tlumene">Noch nicht freigegeben, nur für dich sichtbar</p>}
    </li>
  );
}
