import { useCallback, useEffect, useMemo, useState } from "react";
import type { Zavod, Zeme } from "./types";
import { CCS } from "./data/ccs";
import { ZAVODY } from "./data/zavody";
import {
  dniDo,
  kratkyNazev,
  poMesicich,
  porovnejZavody,
  poVikendech,
  sezonaZavodu,
} from "./ui";
import { mesiceOsy } from "./pohori";
import { posunNa, skocNa, useSiroky } from "./rozmery";
import { dnesniDatum, jeBudouci } from "./prihlasky";
import {
  TEXTY,
  TextyContext,
  lokalizujZavod,
  ulozJazyk,
  vychoziJazyk,
  type Jazyk,
} from "./i18n";
import { Detail } from "./components/Detail";
import { Hlavicka } from "./components/Hlavicka";
import { Mrizka } from "./components/Mrizka";
import { Pohori } from "./components/Pohori";
import { Prihlasky } from "./components/Prihlasky";
import { Radek } from "./components/Radek";
import { Silnice } from "./components/Silnice";
import { Sloupec, doSloupce } from "./components/Sloupec";
import { Stupne } from "./components/Stupne";
import { Vlajka } from "./components/Vlajka";

/* Kalendář a CCS jsou tatáž stránka: CCS jen ukazuje závody pro náš tým. */
const NABIDKA = {
  kalendar: ZAVODY,
  ccs: ZAVODY.filter((z) => CCS.includes(z.id)),
};

/* Sezóny se berou z dat; nová přibude sama s prvním závodem dalšího roku. */
function sezonyZavodu(zavody: Zavod[]): string[] {
  return [...new Set(zavody.map(sezonaZavodu))].sort();
}

/* Po otevření se ukáže sezóna nejbližšího závodu, který se teprve pojede;
   když už žádný není, poslední sezóna. */
function vychoziSezona(zavody: Zavod[]): string {
  const dnes = dnesniDatum();
  const dalsi = zavody.filter((z) => jeBudouci(z, dnes)).sort(porovnejZavody)[0];
  return dalsi ? sezonaZavodu(dalsi) : sezonyZavodu(zavody).slice(-1)[0];
}

/* Nejbližší závod s pevným termínem od dneška. */
function nejblizsiZavod(zavody: Zavod[]): Zavod | undefined {
  const dnes = dnesniDatum();
  return zavody.filter((z) => z.datum !== null && z.datum >= dnes).sort(porovnejZavody)[0];
}

/* Stránky podle hashe, bez routovací knihovny:
   kalendář (prázdný hash, #zavod/<id> v něm otevře závod),
   CCS (#ccs, #ccs/<id>)
   a přihlášky (#mitfahren, #mitfahren/<id závodu> nebo osobní odkaz
   #mitfahren/ich/<klíč>). */
type Stranka =
  | { typ: keyof typeof NABIDKA; zavod: Zavod | null }
  | { typ: "prihlasky"; zavod: string | null; klic: string | null };

function strankaZHash(): Stranka {
  const shoda = window.location.hash.match(/^#(zavod|ccs|mitfahren)(?:\/(.*))?$/i);
  const cast = shoda?.[1].toLowerCase();
  const cesta = decodeURIComponent(shoda?.[2] ?? "");
  if (cast === "mitfahren") {
    if (cesta.startsWith("ich/")) return { typ: "prihlasky", zavod: null, klic: cesta.slice(4) };
    return { typ: "prihlasky", zavod: cesta || null, klic: null };
  }
  const typ = cast === "ccs" ? "ccs" : "kalendar";
  return { typ, zavod: NABIDKA[typ].find((z) => z.id === cesta) ?? null };
}

const STRANKA_Z_URL = strankaZHash();

/* Co má člověk zvolené. Kalendář a CCS si to pamatují každý zvlášť. */
function useVolby(typ: keyof typeof NABIDKA) {
  const zUrl = STRANKA_Z_URL.typ === typ ? STRANKA_Z_URL.zavod : null;
  const [sezona, setSezona] = useState(() =>
    zUrl ? sezonaZavodu(zUrl) : vychoziSezona(NABIDKA[typ]),
  );
  const [zeme, setZeme] = useState<Zeme | "vse">("vse");
  const [pohled, setPohled] = useState<"seznam" | "kalendar">("seznam");
  const [otevreny, setOtevreny] = useState<string | null>(zUrl?.id ?? null);
  return { sezona, setSezona, zeme, setZeme, pohled, setPohled, otevreny, setOtevreny };
}

export default function App() {
  const [stranka, setStranka] = useState<Stranka>(strankaZHash);
  const [jazyk, setJazyk] = useState<Jazyk>(vychoziJazyk);
  const volby = { kalendar: useVolby("kalendar"), ccs: useVolby("ccs") };
  const siroky = useSiroky();

  const naCcs = stranka.typ === "ccs";
  const nabidka = naCcs ? NABIDKA.ccs : NABIDKA.kalendar;
  const { sezona, setSezona, zeme, setZeme, pohled, setPohled, otevreny, setOtevreny } =
    naCcs ? volby.ccs : volby.kalendar;

  const t = TEXTY[jazyk];
  const dnes = dnesniDatum();

  useEffect(() => {
    if (STRANKA_Z_URL.typ !== "prihlasky" && STRANKA_Z_URL.zavod) {
      skocNa(`zavod-${STRANKA_Z_URL.zavod.id}`);
    }
  }, []);

  /* Změna hashe (odkaz, tlačítko Zpět, ručně vložená adresa) přepne stránku,
     případně na ní otevře závod. */
  useEffect(() => {
    function priZmeneHashe() {
      const nova = strankaZHash();
      setStranka(nova);
      if (!nova.zavod) {
        window.scrollTo(0, 0);
      } else if (nova.typ !== "prihlasky") {
        const { id } = nova.zavod;
        const cil = volby[nova.typ];
        cil.setSezona(sezonaZavodu(nova.zavod));
        cil.setZeme("vse");
        cil.setPohled("seznam");
        cil.setOtevreny(id);
        requestAnimationFrame(() => posunNa(`zavod-${id}`));
      }
    }
    // odkaz na závod, který už v adrese je, změnu nevyvolá, ale posunout se má
    function priKliknuti(e: MouseEvent) {
      const odkaz = e.target instanceof Element ? e.target.closest("a") : null;
      if (odkaz?.getAttribute("href") === window.location.hash) priZmeneHashe();
    }
    window.addEventListener("hashchange", priZmeneHashe);
    document.addEventListener("click", priKliknuti);
    return () => {
      window.removeEventListener("hashchange", priZmeneHashe);
      document.removeEventListener("click", priKliknuti);
    };
  }, []);

  useEffect(() => {
    // stránka s přihláškami je jen německy
    const naPrihlaskach = stranka.typ === "prihlasky";
    document.documentElement.lang = naPrihlaskach ? "de" : t.htmlLang;
    document.title = naPrihlaskach
      ? "Roadbook: Wer fährt mit?"
      : naCcs
        ? t.titulekCcs
        : t.titulekStranky;
  }, [t, stranka, naCcs]);

  const vSezone = useMemo(
    () =>
      nabidka
        .filter((z) => sezonaZavodu(z) === sezona)
        .map((z) => lokalizujZavod(z, jazyk))
        .sort(porovnejZavody),
    [nabidka, sezona, jazyk],
  );
  const vybrane = useMemo(
    () => vSezone.filter((z) => zeme === "vse" || z.zeme === zeme),
    [vSezone, zeme],
  );
  const mesice = useMemo(() => poMesicich(vybrane), [vybrane]);
  const osa = useMemo(() => mesiceOsy(vSezone), [vSezone]);
  const dostupneZeme = [...new Set(vSezone.map((z) => z.zeme))];

  /* Vedle seznamu je vždycky otevřený nějaký závod: vybraný, jinak nejbližší.
     Na užším displeji jen ten, na který člověk ťukl. */
  const vychozi = siroky ? (nejblizsiZavod(vybrane) ?? vybrane[0]) : undefined;
  const vybrany = vybrane.find((z) => z.id === otevreny) ?? vychozi;

  const vzhled = useCallback(
    (z: Zavod) => {
      if (zeme !== "vse" && z.zeme !== zeme) return "prazdna";
      return jeBudouci(z, dnes) ? "plna" : "opar";
    },
    [zeme, dnes],
  );
  const popisek = useCallback(
    (z: Zavod) => (zeme === "vse" || z.zeme === zeme ? [kratkyNazev(z)] : null),
    [zeme],
  );

  function zmenJazyk(novy: Jazyk) {
    setJazyk(novy);
    ulozJazyk(novy);
  }

  const odkaz = (id: string) => (naCcs ? `#ccs/${id}` : `#zavod/${id}`);

  function otevri(id: string | null) {
    setOtevreny(id);
    const zaklad = window.location.pathname + window.location.search;
    window.history.replaceState(null, "", zaklad + (id ? odkaz(id) : naCcs ? "#ccs" : ""));
  }

  function zmenSezonu(nova: string) {
    if (nova === sezona) return;
    setSezona(nova);
    otevri(null);
    const maZemi = nabidka.some((z) => sezonaZavodu(z) === nova && z.zeme === zeme);
    if (!maZemi) setZeme("vse");
  }

  if (stranka.typ === "prihlasky") {
    return <Prihlasky cil={stranka} />;
  }

  const dalsi = nejblizsiZavod(nabidka);
  const sezony = sezonyZavodu(nabidka);

  return (
    <TextyContext.Provider value={t}>
      <Pohori
        key={`${stranka.typ} ${sezona}`}
        zavody={vSezone}
        mesice={osa}
        dnes={dnes}
        vybrany={vybrany?.id ?? null}
        vzhled={vzhled}
        popisek={popisek}
        odkaz={(z) => odkaz(z.id)}
      >
        <Hlavicka stranka={stranka.typ} jazyk={{ zvoleny: jazyk, zmen: zmenJazyk }} />
        <div className={"titul" + (naCcs ? " titul--kratky" : "")}>
          <h1 data-prekazka>{naCcs ? t.nadpisCcs : t.nadpis}</h1>
          {naCcs && (
            <div className="uvod" data-prekazka>
              <p>{t.vyberCcs}</p>
              <p>{t.navod}</p>
            </div>
          )}
          <div className="sezony" role="group" aria-label={t.vyberSezony} data-prekazka>
            {sezony.length > 1
              ? sezony.map((s) => (
                  <button key={s} aria-pressed={sezona === s} onClick={() => zmenSezonu(s)}>
                    {s}
                  </button>
                ))
              : sezona}
          </div>
        </div>
        <div className="uvod">
          {!naCcs && <p data-prekazka>{t.navod}</p>}
          <Stupne />
          {dalsi?.datum && (
            <p data-prekazka>
              {t.nejblizsi}{" "}
              <a href={odkaz(dalsi.id)}>{lokalizujZavod(dalsi, jazyk).nazev}</a>,{" "}
              {t.zaDni(dniDo(dalsi.datum, dnes))}
            </p>
          )}
        </div>
      </Pohori>
      <Silnice mesice={osa} dnes={dnes} sObsahem={mesice.map(([klic]) => klic)} />

      <div className="sirka stranka">
        <search className="filtr">
          <div className="volby" role="group" aria-label={t.vyberZeme}>
            <button aria-pressed={zeme === "vse"} onClick={() => setZeme("vse")}>
              {t.vseZeme} <small>{vSezone.length}</small>
            </button>
            {dostupneZeme.map((z) => (
              <button key={z} aria-pressed={zeme === z} onClick={() => setZeme(z)}>
                <Vlajka zeme={z} />
                <span className="zeme-dlouze" aria-hidden="true">
                  {t.nazvyZemi[z]}
                </span>
                <span className="zeme-kratce" aria-hidden="true">
                  {z}
                </span>{" "}
                <small>{vSezone.filter((x) => x.zeme === z).length}</small>
              </button>
            ))}
          </div>
          <div className="volby" role="group" aria-label={t.vyberPohledu}>
            <button aria-pressed={pohled === "seznam"} onClick={() => setPohled("seznam")}>
              {t.seznam}
            </button>
            <button aria-pressed={pohled === "kalendar"} onClick={() => setPohled("kalendar")}>
              {t.kalendar}
            </button>
          </div>
        </search>

        <div className="rozlozeni">
          <main>
            {mesice.length === 0 && <p className="prazdno">{t.prazdno}</p>}
            {mesice.map(([klic, zavody]) => (
              <section key={klic} id={`mesic-${klic}`} className="mesic">
                <h2>
                  {t.mesice[Number(klic.slice(5)) - 1]} <small>{t.pocetZavodu(zavody.length)}</small>
                </h2>
                {pohled === "seznam" ? (
                  poVikendech(zavody).map((vikend) => (
                    <ul key={vikend[0].id} className="vikend">
                      {vikend.map((z, i) => (
                        <Radek
                          key={z.id}
                          zavod={z}
                          sDatem={i === 0 || vikend[i - 1].datum !== z.datum}
                          vybrany={vybrany?.id === z.id}
                          siroky={siroky}
                          naKlik={(klik) => {
                            otevri(!siroky && otevreny === z.id ? null : z.id);
                            if (siroky) doSloupce(klik);
                          }}
                        >
                          {!siroky && vybrany?.id === z.id && (
                            <Detail zavod={z} samostatne={false} />
                          )}
                        </Radek>
                      ))}
                    </ul>
                  ))
                ) : (
                  <Mrizka
                    zavody={zavody}
                    mesic={klic}
                    vybrany={vybrany?.id ?? null}
                    naKlik={(id, klik) => {
                      otevri(id);
                      if (siroky) return doSloupce(klik);
                      setPohled("seznam");
                      requestAnimationFrame(() => posunNa(`zavod-${id}`));
                    }}
                  />
                )}
              </section>
            ))}
          </main>

          {siroky && vybrany && (
            <Sloupec obsah={vybrany.id}>
              <Detail zavod={vybrany} samostatne />
            </Sloupec>
          )}

          <footer className="paticka">
            <p>{naCcs ? t.rozsahCcs : t.rozsah}</p>
            <p>{t.stupne}</p>
            <p>{t.poznamka}</p>
          </footer>
        </div>
      </div>
    </TextyContext.Provider>
  );
}
