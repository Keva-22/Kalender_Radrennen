import { useEffect, useState } from "react";
import type { MesicOsy } from "../pohori";
import { useTexty } from "../i18n";
import { posunNa } from "../rozmery";
import { odsazeniOsy } from "./Pohori";

/* Silnice pod horami: měsíce sezóny jako tlačítka. Při posouvání zůstává
   nahoře, takže se dá kdykoli přejít na jiný měsíc. */

interface Props {
  mesice: MesicOsy[];
  dnes: string;
  /** Měsíce, které mají na stránce svou sekci (id `mesic-<klíč>`). */
  sObsahem: string[];
}

export function Silnice({ mesice, dnes, sObsahem }: Props) {
  const t = useTexty();
  const aktivni = useAktivniMesic(sObsahem);
  // stejné odsazení jako u hor, šířku osy tady řídí CSS
  const { ted } = odsazeniOsy(mesice, dnes, 0);
  return (
    <nav className="silnice" aria-label={t.mesiceNadpis}>
      <div
        className={
          "sirka silnice-mesice" +
          (ted < 0 ? " silnice-mesice--pred" : ted > 1 ? " silnice-mesice--po" : "")
        }
      >
        {mesice.map(({ klic, dni }) => {
          const cislo = Number(klic.slice(5)) - 1;
          return (
            <button
              key={klic}
              style={{ flexGrow: dni }}
              disabled={!sObsahem.includes(klic)}
              aria-current={aktivni === klic ? "true" : undefined}
              onClick={() => posunNa(`mesic-${klic}`)}
            >
              <span className="dlouze">{t.mesice[cislo]}</span>
              <span className="kratce">{t.mesiceZkratky[cislo]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** Měsíc, jehož sekce je právě pod silnicí; nahoře na stránce žádný. */
function useAktivniMesic(klice: string[]): string | null {
  const [aktivni, setAktivni] = useState<string | null>(null);
  const seznam = klice.join(" ");
  useEffect(() => {
    let snimek = 0;
    function zjisti() {
      snimek = 0;
      let nalezeny: string | null = null;
      for (const klic of seznam.split(" ")) {
        const sekce = document.getElementById(`mesic-${klic}`);
        if (sekce && sekce.getBoundingClientRect().top < 160) nalezeny = klic;
      }
      setAktivni(nalezeny);
    }
    function priPosunu() {
      if (!snimek) snimek = requestAnimationFrame(zjisti);
    }
    zjisti();
    window.addEventListener("scroll", priPosunu, { passive: true });
    window.addEventListener("resize", priPosunu);
    return () => {
      cancelAnimationFrame(snimek);
      window.removeEventListener("scroll", priPosunu);
      window.removeEventListener("resize", priPosunu);
    };
  }, [seznam]);
  return aktivni;
}
