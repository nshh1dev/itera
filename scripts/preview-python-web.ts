import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { auditPreview } from "./python-web-audit";
import { buildPreview, previewFiles } from "./python-web-catalog";

async function main(write: boolean) {
  const preview = buildPreview();
  const files = previewFiles(preview);
  const audit = await auditPreview(preview);
  const { index } = preview;
  console.log(`${index.edition} · fuentes ${index.sourceEdition} · ${index.modules.length} módulos · sin publicación ni progreso`);
  for (const origin of ["route", "training"]) {
    const rows = audit.entries.filter(row => row.origin === origin);
    const sum = (field: "cases" | "hidden" | "withheld" | "examples" | "proposals") => rows.reduce((n, row) => n + row[field], 0);
    console.log(`${origin === "route" ? "Rutas" : "Modo infinito"}: ${rows.length} fichas, ${sum("cases")} casos de origen; ` +
      `${sum("examples")} ejemplos, ${sum("hidden")} ocultos excluidos, ${sum("withheld")} especiales reservados, ${sum("proposals")} propuestas nuevas.`);
  }
  const checked = audit.entries.filter(row => row.audit !== null);
  console.log(`Pyodide ${audit.pyodide} en Node · Python ${audit.python}. Dos soluciones válidas en ${checked.length} fichas. Otras ${audit.entries.length - checked.length} se comprueban por separado.`);
  console.log(`Plantillas que no resuelven la ficha: ${checked.filter(row => row.audit?.starterRejected).length}. ` +
    `Errores previstos detectados solo por ejemplos: ${checked.filter(row => row.audit?.mistakeRejectedByExamples).length}; ` +
    `con propuestas: ${checked.filter(row => row.audit?.mistakeRejected).length}; ` +
    `con la regla conceptual: ${checked.filter(row => row.audit?.mistakeRejectedWithConcept).length}.`);
  if (!write) return;

  // Destino nuevo y no configurable: no mezclar ensayos ni sobrescribir una edición previa.
  mkdirSync(".local", { recursive: true });
  const root = mkdtempSync(join(".local", "python-web-"));
  const web = join(root, "web");
  for (const folder of ["routes", "training"]) mkdirSync(join(web, folder), { recursive: true });
  for (const [name, bytes] of files) writeFileSync(join(web, name), bytes, { flag: "wx" });
  writeFileSync(join(root, "inventory.json"), JSON.stringify({
    edition: index.edition, sourceEdition: index.sourceEdition, ...audit,
  }, null, 2), { flag: "wx" });
  console.log(`${root}: web/index.json y fichas de prueba; inventory.json es solo para revisión privada.`);
}

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== "--write")) {
  console.error("Uso: npm run content:web -- [--write]");
  process.exitCode = 1;
} else {
  // No volcar errores de validación, trazas Python ni datos de las pruebas en el registro.
  main(args.length === 1).catch(() => {
    console.error("No se pudo generar la vista previa. Revisa en privado las fuentes, el sello de la proyección y la auditoría.");
    process.exitCode = 1;
  });
}
