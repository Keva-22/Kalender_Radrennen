import { useState, type FormEvent } from "react";
import type { Zavod } from "../types";
import {
  ChybaPrihlasky,
  smazPrihlasku,
  ulozPrihlasku,
  type Ja,
  type KodChyby,
  type Odvoz,
  type StavOsoby,
  type Ucast,
  type Udaje,
} from "../prihlasky";

/* Formulář přihlášky na jeden závod, jen německy. Nahradí na chvíli seznam
   přihlášených u vybraného závodu; po uložení nebo zrušení se zase vrátí. */

const UCAST_VOLBY: [Ucast, string][] = [
  ["jede", "Ja, ich bin dabei"],
  ["mozna", "Vielleicht"],
];

const ODVOZ_VOLBY: [Odvoz | "", string][] = [
  ["nabizi", "Ich habe ein Auto und freie Plätze"],
  ["hleda", "Ich suche eine Mitfahrgelegenheit"],
  ["vyreseno", "Meine Anreise ist geklärt"],
  ["", "Weiß ich noch nicht"],
];

const CHYBY: Record<KodChyby, string> = {
  souhlas: "Bitte bestätige, dass deine Angaben veröffentlicht werden dürfen.",
  neplatne: "Bitte prüf deinen Namen und die Angaben.",
  limit: "Heute ist das Limit für Anmeldungen erreicht. Versuch es morgen noch einmal.",
  sit: "Das Senden hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.",
};

interface Props {
  zavod: Zavod;
  moje: Udaje | undefined;
  ja: Ja | null;
  klic: string | null;
  zavri: () => void;
  poUlozeni: (vysledek: { klic: string | null; stav: StavOsoby }) => void;
  poSmazani: () => void;
}

export function FormularPrihlasky({ zavod, moje, ja, klic, zavri, poUlozeni, poSmazani }: Props) {
  const [jmeno, setJmeno] = useState(ja?.jmeno ?? "");
  const [ucast, setUcast] = useState<Ucast>(moje?.ucast ?? "jede");
  const [trasa, setTrasa] = useState(moje?.trasa ?? "");
  const [tempo, setTempo] = useState(moje?.tempo ?? "");
  const [odvoz, setOdvoz] = useState<Odvoz | "">(moje?.odvoz ?? "");
  const [komentar, setKomentar] = useState(moje?.komentar ?? "");
  const [souhlas, setSouhlas] = useState(false);
  const [past, setPast] = useState("");
  const [odesila, setOdesila] = useState(false);
  const [chyba, setChyba] = useState<KodChyby | null>(null);

  const id = (pole: string) => `${zavod.id}-${pole}`;
  const trasy = [...new Set([...zavod.trasy.map((t) => t.nazev), ...(trasa ? [trasa] : [])])];

  /** Odešle požadavek; při chybě zůstane formulář vyplněný. */
  async function posli(pozadavek: () => Promise<void>) {
    setChyba(null);
    setOdesila(true);
    try {
      await pozadavek();
    } catch (err) {
      setChyba(err instanceof ChybaPrihlasky ? err.kod : "sit");
      setOdesila(false);
    }
  }

  function odeslat(e: FormEvent) {
    e.preventDefault();
    void posli(async () => {
      const vysledek = await ulozPrihlasku({
        klic,
        zavodId: zavod.id,
        zavod: zavod.nazev,
        jmeno: jmeno.trim(),
        ucast,
        trasa,
        tempo: tempo.trim(),
        odvoz,
        komentar: komentar.trim(),
        souhlas,
        web: past,
      });
      poUlozeni(vysledek);
    });
  }

  function smazat() {
    if (!klic || !window.confirm(`Deine Anmeldung für ${zavod.nazev} löschen?`)) return;
    void posli(async () => {
      await smazPrihlasku(klic, zavod.id);
      poSmazani();
    });
  }

  return (
    <form
      className="formular"
      id="formular"
      tabIndex={-1}
      aria-label={`Anmeldung für ${zavod.nazev}`}
      onSubmit={odeslat}
    >
      <div className="pole">
        <label htmlFor={id("jmeno")}>Dein Name</label>
        <input
          id={id("jmeno")}
          value={jmeno}
          onChange={(e) => setJmeno(e.target.value)}
          required
          maxLength={40}
          autoComplete="given-name"
          placeholder="Vorname und Initial, z. B. Anna M."
          aria-describedby={ja ? id("jmeno-napoveda") : undefined}
        />
        {ja && (
          <span id={id("jmeno-napoveda")} className="tlumene">
            Gilt für alle deine Anmeldungen.
          </span>
        )}
      </div>

      <fieldset className="pole">
        <legend>Fährst du mit?</legend>
        <div className="volby volby--pole">
          {UCAST_VOLBY.map(([hodnota, popis]) => (
            <label key={hodnota}>
              <input
                className="jen-ctecka"
                type="radio"
                name={id("ucast")}
                value={hodnota}
                checked={ucast === hodnota}
                onChange={() => setUcast(hodnota)}
              />
              <span>{popis}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="pole-vedle">
        {trasy.length > 0 && (
          <div className="pole">
            <label htmlFor={id("trasa")}>Strecke</label>
            <select id={id("trasa")} value={trasa} onChange={(e) => setTrasa(e.target.value)}>
              <option value="">Noch offen</option>
              {trasy.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="pole">
          <label htmlFor={id("tempo")}>Tempo</label>
          <input
            id={id("tempo")}
            value={tempo}
            onChange={(e) => setTempo(e.target.value)}
            maxLength={60}
            placeholder="z. B. 28 km/h"
          />
        </div>
      </div>

      <fieldset className="pole">
        <legend>Wie kommst du hin?</legend>
        {ODVOZ_VOLBY.map(([hodnota, popis]) => (
          <label key={hodnota || "zadna"} className="volba">
            <input
              type="radio"
              name={id("odvoz")}
              value={hodnota}
              checked={odvoz === hodnota}
              onChange={() => setOdvoz(hodnota)}
            />
            {popis}
          </label>
        ))}
      </fieldset>

      <div className="pole">
        <label htmlFor={id("komentar")}>Kommentar</label>
        <textarea
          id={id("komentar")}
          value={komentar}
          onChange={(e) => setKomentar(e.target.value)}
          maxLength={500}
          rows={2}
          placeholder="z. B. Start aus Wien, wie man dich erreicht (Strava, Instagram)"
        />
      </div>

      {/* past na roboty: člověk ji nevidí ani na ni nenarazí klávesnicí */}
      <div className="jen-ctecka" aria-hidden="true">
        <label htmlFor={id("web")}>Website</label>
        <input
          id={id("web")}
          value={past}
          onChange={(e) => setPast(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {!ja && (
        <label className="volba">
          <input
            type="checkbox"
            checked={souhlas}
            onChange={(e) => setSouhlas(e.target.checked)}
            required
          />
          Ich bin einverstanden, dass mein Name und meine Angaben nach der Freigabe
          öffentlich auf dieser Seite erscheinen.
        </label>
      )}

      {chyba && (
        <p className="formular-chyba" role="alert">
          {CHYBY[chyba]}
        </p>
      )}

      <div className="detail-akce">
        <button className="tlacitko" type="submit" disabled={odesila}>
          {odesila ? "Wird gesendet …" : moje ? "Änderung speichern" : "Anmelden"}
        </button>
        <button className="tlacitko tlacitko--obrys" type="button" onClick={zavri} disabled={odesila}>
          Abbrechen
        </button>
        {moje && klic && (
          <button className="odkaz" type="button" onClick={smazat} disabled={odesila}>
            Anmeldung löschen
          </button>
        )}
      </div>
    </form>
  );
}
