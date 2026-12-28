import { useSyncExternalStore } from "react";

/* Od téhle šířky je vedle seznamu místo na sloupec s detailem závodu.
   Stejná hodnota je v app.css. */
const siroky = window.matchMedia("(min-width: 1200px)");

export function useSiroky(): boolean {
  return useSyncExternalStore(
    (zmena) => {
      siroky.addEventListener("change", zmena);
      return () => siroky.removeEventListener("change", zmena);
    },
    () => siroky.matches,
  );
}

/** Skok na závod z odkazu, se kterým se stránka otevřela. Než se načte písmo,
    mění se výška hlavičky, proto se poloha potom ještě srovná. */
export function skocNa(id: string): void {
  const skoc = () => document.getElementById(id)?.scrollIntoView();
  skoc();
  void document.fonts.ready.then(() => requestAnimationFrame(skoc));
}

/** Posun na prvek; kdo má v systému vypnuté animace, skočí rovnou. */
export function posunNa(id: string, block: ScrollLogicalPosition = "start"): void {
  const klidne = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: klidne ? "auto" : "smooth", block });
}
