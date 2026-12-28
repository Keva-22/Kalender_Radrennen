import { NAZVY_JAZYKU, useTexty, type Jazyk } from "../i18n";
import { PRIHLASKY_ZAPNUTE } from "../prihlasky";
import { Logo } from "./Logo";

const JAZYKY: Jazyk[] = ["cs", "de", "it"];

interface Props {
  stranka: "kalendar" | "prihlasky";
  /** Bez přepínače: stránka s přihláškami je jen německy. */
  jazyk?: { zvoleny: Jazyk; zmen: (novy: Jazyk) => void };
}

/** Horní řádek obou stránek: značka, dvě stránky, jazyk. */
export function Hlavicka({ stranka, jazyk }: Props) {
  const t = useTexty();
  return (
    <div className="hlavicka" data-prekazka>
      <a className="znacka" href="#">
        <Logo />
        Roadbook
      </a>
      {PRIHLASKY_ZAPNUTE && (
        <nav className="stranky">
          <a href="#" aria-current={stranka === "kalendar" ? "page" : undefined}>
            {t.navKalendar}
          </a>
          <a href="#mitfahren" aria-current={stranka === "prihlasky" ? "page" : undefined}>
            {t.navPrihlasky}
          </a>
        </nav>
      )}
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
