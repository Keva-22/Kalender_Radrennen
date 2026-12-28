import { useCallback, useEffect, useMemo, useState } from "react";
import type { Zavod, Zeme } from "./types";
import { ZAVODY } from "./data/zavody";
import { dniDo, klicMesice, kratkyNazev, poMesicich, porovnejZavody, poVikendech } from "./ui";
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

/* Sezóny se berou z dat; nová přibude sama s prvním závodem dalšího roku. */
const SEZONY = [...new Set(ZAVODY.map((z) => klicMesice(z).slice(0, 4)))].sort();

/* Po otevření se ukáže sezóna nejbližšího závodu, který se teprve pojede;
   když už žádný není, poslední sezóna. */
function vychoziSezona(): string {
  const dnes = dnesniDatum();
  const dalsi = ZAVODY.filter((z) => jeBudouci(z, dnes)).sort(porovnejZavody)[0];
  return dalsi ? klicMesice(dalsi).slice(0, 4) : SEZONY[SEZONY.length - 1];
}

/* Nejbližší závod s pevným termínem od dneška. */
function nejblizsiZavod(zavody: Zavod[]): Zavod | undefined {
  const dnes = dnesniDatum();
  return zavody.filter((z) => z.datum !== null && z.datum >= dnes).sort(porovnejZavody)[0];
}

/* Sdílení závodu přes hash: #zavod/<id>. Bez routovací knihovny. */
function zavodZHash(): Zavod | null {
  const shoda = window.location.hash.match(/^#zavod\/(.+)$/);
  if (!shoda) return null;
  const id = decodeURIComponent(shoda[1]);
  return ZAVODY.find((z) => z.id === id) ?? null;
}

const ZAVOD_Z_URL = zavodZHash();

/* Vedlejší stránka s přihláškami: #mitfahren, #mitfahren/<id závodu>,
   nebo osobní odkaz #mitfahren/ich/<klíč>. */
type Stranka =
  | { typ: "kalendar" }
  | { typ: "prihlasky"; zavod: string | null; klic: string | null };

function strankaZHash(): Stranka {
  const shoda = window.location.hash.match(/^#mitfahren(?:\/(.+))?$/);
  if (!shoda) return { typ: "kalendar" };
  const cesta = shoda[1] ? decodeURIComponent(shoda[1]) : "";
  if (cesta.startsWith("ich/")) return { typ: "prihlasky", zavod: null, klic: cesta.slice(4) };
  return { typ: "prihlasky", zavod: cesta || null, klic: null };
}

export default function App() {
  const [stranka, setStranka] = useState<Stranka>(strankaZHash);
  const [jazyk, setJazyk] = useState<Jazyk>(vychoziJazyk);
  const [sezona, setSezona] = useState(() =>
    ZAVOD_Z_URL ? klicMesice(ZAVOD_Z_URL).slice(0, 4) : vychoziSezona(),
  );
  const [zeme, setZeme] = useState<Zeme | "vse">("vse");
  const [pohled, setPohled] = useState<"seznam" | "kalendar">("seznam");
  const [otevreny, setOtevreny] = useState<string | null>(ZAVOD_Z_URL?.id ?? null);
  const siroky = useSiroky();

  const t = TEXTY[jazyk];
  const dnes = dnesniDatum();

  useEffect(() => {
    if (ZAVOD_Z_URL) skocNa(`zavod-${ZAVOD_Z_URL.id}`);
  }, []);

  /* Změna hashe (odkaz, tlačítko Zpět, ručně vložená adresa) přepne stránku,
     případně otevře závod z #zavod/<id>. */
  useEffect(() => {
    function priZmeneHashe() {
      const nova = strankaZHash();
      setStranka(nova);
      const zavod = nova.typ === "kalendar" ? zavodZHash() : null;
      if (zavod) {
        setSezona(klicMesice(zavod).slice(0, 4));
        setZeme("vse");
        setPohled("seznam");
        setOtevreny(zavod.id);
        requestAnimationFrame(() => posunNa(`zavod-${zavod.id}`));
      } else if (nova.typ === "kalendar" || !nova.zavod) {
        window.scrollTo(0, 0);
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
    document.title = naPrihlaskach ? "Roadbook: Wer fährt mit?" : t.titulekStranky;
  }, [t, stranka]);

  const vSezone = useMemo(
    () =>
      ZAVODY.filter((z) => klicMesice(z).startsWith(sezona))
        .map((z) => lokalizujZavod(z, jazyk))
        .sort(porovnejZavody),
    [sezona, jazyk],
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

  function otevri(id: string | null) {
    setOtevreny(id);
    const zaklad = window.location.pathname + window.location.search;
    window.history.replaceState(null, "", id ? `${zaklad}#zavod/${id}` : zaklad);
  }

  function zmenSezonu(nova: string) {
    if (nova === sezona) return;
    setSezona(nova);
    otevri(null);
    const maZemi = ZAVODY.some((z) => klicMesice(z).startsWith(nova) && z.zeme === zeme);
    if (!maZemi) setZeme("vse");
  }

  if (stranka.typ === "prihlasky") {
    return <Prihlasky cil={stranka} />;
  }

  const dalsi = nejblizsiZavod(ZAVODY);

  return (
    <TextyContext.Provider value={t}>
      <Pohori
        key={sezona}
        zavody={vSezone}
        mesice={osa}
        dnes={dnes}
        vybrany={vybrany?.id ?? null}
        vzhled={vzhled}
        popisek={popisek}
        odkaz={(z) => `#zavod/${z.id}`}
      >
        <Hlavicka stranka="kalendar" jazyk={{ zvoleny: jazyk, zmen: zmenJazyk }} />
        <div className="titul">
          <h1 data-prekazka>{t.nadpis}</h1>
          <div className="sezony" role="group" aria-label={t.vyberSezony} data-prekazka>
            {SEZONY.map((s) => (
              <button key={s} aria-pressed={sezona === s} onClick={() => zmenSezonu(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="uvod">
          <p data-prekazka>{t.navod}</p>
          <Stupne />
          {dalsi?.datum && (
            <p data-prekazka>
              {t.nejblizsi}{" "}
              <a href={`#zavod/${dalsi.id}`}>{lokalizujZavod(dalsi, jazyk).nazev}</a>,{" "}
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
            <p>{t.rozsah}</p>
            <p>{t.stupne}</p>
            <p>{t.poznamka}</p>
          </footer>
        </div>
      </div>
    </TextyContext.Provider>
  );
}
