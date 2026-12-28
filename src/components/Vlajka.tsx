import type { ReactNode } from "react";
import type { Zeme } from "../types";
import { useTexty } from "../i18n";

/* Malé vlajky jako SVG v poměru 3 : 2 (emoji vlajky Windows nevykreslí).
   Znaky jsou zjednodušené na velikost, ve které se vlajky zobrazují, ale
   chybět nesmějí: bez nich by z Chorvatska bylo Nizozemsko a ze Slovenska
   Rusko. */

/** Tři stejně vysoké vodorovné pruhy. */
function pruhy(horni: string, stredni: string, dolni: string) {
  return (
    <>
      <path fill={horni} d="M0 0h18v4H0z" />
      <path fill={stredni} d="M0 4h18v4H0z" />
      <path fill={dolni} d="M0 8h18v4H0z" />
    </>
  );
}

const KRESBY: Record<Zeme, ReactNode> = {
  // bílý a červený pruh, přes ně modrý klín od žerdi do středu
  CZ: (
    <>
      <path fill="#fff" d="M0 0h18v6H0z" />
      <path fill="#d7141a" d="M0 6h18v6H0z" />
      <path fill="#11457e" d="M0 0l9 6-9 6z" />
    </>
  ),
  AT: pruhy("#c8102e", "#fff", "#c8102e"),
  DE: pruhy("#000", "#d00", "#ffce00"),
  IT: (
    <>
      <path fill="#009246" d="M0 0h6v12H0z" />
      <path fill="#fff" d="M6 0h6v12H6z" />
      <path fill="#ce2b37" d="M12 0h6v12h-6z" />
    </>
  ),
  // uprostřed šachovnice 5 × 5, vlevo nahoře červená, nad ní modrá koruna
  HR: (
    <>
      {pruhy("#f00", "#fff", "#171796")}
      <path fill="#0093dd" d="M6.2 3.4l-.3-1.5 1.4.4L9 1.6l1.7.7 1.4-.4-.3 1.5z" />
      <path fill="#fff" stroke="#f00" strokeWidth=".5" d="M6.5 3.4h5v3.7a2.5 2.3 0 0 1-5 0z" />
      <path
        stroke="#f00"
        strokeDasharray="1"
        d="M6.5 3.9h5M7.5 4.9h3M6.5 5.9h5M7.5 6.9h3M8.5 7.9h1"
      />
    </>
  ),
  // u žerdi červený štít s bílým dvojkřížem na modrém trojvrší
  SK: (
    <>
      {pruhy("#fff", "#0b4ea2", "#ee1c25")}
      <path fill="#fff" d="M2.6 2.5h5.8v4c0 1.9-1.3 2.9-2.9 3.6-1.6-.7-2.9-1.7-2.9-3.6z" />
      <path fill="#ee1c25" d="M3.1 3h4.8v3.5c0 1.6-1 2.4-2.4 3-1.4-.6-2.4-1.4-2.4-3z" />
      <path
        fill="#0b4ea2"
        d="M3.3 7.5c.5-.6 1.1-.6 1.4-.2.4-.7 1.2-.7 1.6 0 .3-.4.9-.4 1.4.2-.4.9-1.2 1.6-2.2 2-1-.4-1.8-1.1-2.2-2z"
      />
      <path stroke="#fff" strokeWidth=".6" d="M5.5 3.5v3.6M4.6 4.5h1.8M4.2 5.6h2.6" />
    </>
  ),
};

/** Čtečka místo vlajky přečte název země. */
export function Vlajka({ zeme }: { zeme: Zeme }) {
  const t = useTexty();
  return (
    <svg
      className="vlajka"
      viewBox="0 0 18 12"
      width="18"
      height="12"
      role="img"
      aria-label={t.nazvyZemi[zeme]}
    >
      {KRESBY[zeme]}
    </svg>
  );
}
