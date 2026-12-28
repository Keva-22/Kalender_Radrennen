import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useTexty } from "../i18n";

/* Sloupec s vybraným závodem vedle seznamu, na všech stránkách stejný. */

interface Props {
  /** Mění se s obsahem: nový obsah začíná vždycky nahoře. */
  obsah: string;
  children: ReactNode;
}

export function Sloupec({ obsah, children }: Props) {
  const t = useTexty();
  const sloupec = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    // bez závorek by efekt vrátil Promise, který scrollTo v Chromu dává, a React spadne
    sloupec.current?.scrollTo(0, 0);
  }, [obsah]);
  return (
    <aside
      ref={sloupec}
      className="sloupec"
      aria-label={t.vybranyZavod}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") document.querySelector<HTMLElement>(VYBRANY)?.focus();
      }}
    >
      {children}
    </aside>
  );
}

const VYBRANY = ".radek--vybrany .radek-tlacitko, .mrizka-zavod--vybrany";

/** Kdo vybere závod klávesnicí, pokračuje ve sloupci a nemusí projít celý
    zbytek seznamu; Escape ho vrátí zpátky na řádek. Kliknutí myší má
    `detail` ≥ 1 a fokus nechá na místě. */
export function doSloupce(klik: { detail: number }): void {
  if (klik.detail > 0) return;
  requestAnimationFrame(() => document.querySelector<HTMLElement>(".sloupec")?.focus());
}
