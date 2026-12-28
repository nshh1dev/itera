import { channel } from "node:diagnostics_channel";
import { appendFileSync } from "node:fs";
import { realPiston } from "../../scripts/browser-suites.mjs";

// Solo en el servidor de prueba. El reloj monotónico de Linux es común a
// Next y Playwright en el mismo contenedor. Nunca registrar cuerpos ni cabeceras.
const starts = new WeakMap();
channel("undici:request:create").subscribe(({ request }) => {
  if (request.origin === realPiston && ["/api/v2/execute", "/api/v2/runtimes"].includes(request.path)) {
    starts.set(request, Number(process.hrtime.bigint()) / 1e6);
  }
});
channel("undici:request:trailers").subscribe(({ request }) => {
  const start = starts.get(request);
  if (start === undefined) return;
  const end = Number(process.hrtime.bigint()) / 1e6;
  const kind = request.path === "/api/v2/execute" ? "execute" : "lookup";
  appendFileSync(".local/piston-times.jsonl", JSON.stringify({ kind, start, end }) + "\n");
});
