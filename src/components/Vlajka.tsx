import type { Zeme } from "../types";
import { useTexty } from "../i18n";

/* Malá vlajka z CSS přechodů (bez obrázků a emoji, které Windows
   nevykreslí). Čtečka přečte název země. */
export function Vlajka({ zeme }: { zeme: Zeme }) {
  const t = useTexty();
  return (
    <span className={`vlajka vlajka--${zeme}`} role="img" aria-label={t.nazvyZemi[zeme]} />
  );
}
