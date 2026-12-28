import { cestaHory } from "../pohori";
import { PROFILY } from "../ui";
import { useTexty } from "../i18n";

/* Čtyři stupně obtížnosti, od roviny po hory: stejné barvy i sklon svahu,
   jaké mají hory v obrázku. */
const VYSKY = { rovina: 4, zvlnena: 8, kopcovita: 13, horska: 18 };

export function Stupne() {
  const t = useTexty();
  return (
    <ul className="stupne" data-prekazka>
      {PROFILY.map(({ klic }) => (
        <li key={klic}>
          <svg width="20" height="18" aria-hidden="true">
            <path className={`stupen--${klic}`} d={cestaHory(10, 20, VYSKY[klic], 18)} />
          </svg>
          {t.profily[klic]}
        </li>
      ))}
    </ul>
  );
}
