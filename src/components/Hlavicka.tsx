import { NAZVY_JAZYKU, useTexty, type Jazyk } from "../i18n";
import { PRIHLASKY_ZAPNUTE } from "../prihlasky";
import { Logo } from "./Logo";

const JAZYKY: Jazyk[] = ["cs", "de", "it"];

interface Props {
  stranka: "kalendar" | "prihlasky" | "ccs";
  /** Bez přepínače: stránka s přihláškami je jen německy. */
  jazyk?: { zvoleny: Jazyk; zmen: (novy: Jazyk) => void };
}

/** Horní řádek všech stránek: značka, menu, jazyk. */
export function Hlavicka({ stranka, jazyk }: Props) {
  const t = useTexty();
  return (
    <div className="hlavicka" data-prekazka>
      <a className="znacka" href="#">
        <Logo />
        Roadbook
      </a>
      <nav className="stranky">
        <a href="#" aria-current={stranka === "kalendar" ? "page" : undefined}>
          {t.navKalendar}
        </a>
        {PRIHLASKY_ZAPNUTE && (
          <a href="#mitfahren" aria-current={stranka === "prihlasky" ? "page" : undefined}>
            <span className="dlouze">{t.navPrihlasky}</span>
            <span className="kratce">{t.navPrihlaskyKratce}</span>
          </a>
        )}
        <a href="#ccs" aria-current={stranka === "ccs" ? "page" : undefined}>
          CCS
        </a>
      </nav>
      {jazyk && (
        <div className="jazyky" role="group" aria-label={t.vyberJazyka}>
          {JAZYKY.map((j) => (
            <button
              key={j}
              lang={j}
              aria-pressed={jazyk.zvoleny === j}
              onClick={() => jazyk.zmen(j)}
            >
              <span className="dlouze">{NAZVY_JAZYKU[j]}</span>
              <span className="kratce">
                {j.toUpperCase()}
                <span className="jen-ctecka"> {NAZVY_JAZYKU[j]}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
