import { assertTestTarget } from "../../scripts/browser-suites.mjs";

// Playwright también puede invocarse directamente. Bloquear el arranque de
// Next fuera de la base efímera, sin impedir el descubrimiento con --list.
assertTestTarget(process.env);

if (process.env.ITERA_TEST_SUITE === "baseline") await import("./piston-timing.mjs");
