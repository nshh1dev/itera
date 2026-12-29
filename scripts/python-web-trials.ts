import { buildPreview, previewFiles } from "./python-web-catalog";
import type { Trial } from "../src/lib/browser-trials";

// Solo durante la compilación. Seleccionar campos de la proyección ya revisada.
// No entregar a Next las fuentes de autoría, la auditoría ni el inventario.
export function browserTrials(): Trial[] {
  const preview = buildPreview();
  previewFiles(preview);
  const trials: Trial[] = [];
  for (const [i, card] of preview.index.cards.entries()) {
    const detail = preview.details[i];
    const { title, level, minutes, id: slug } = card;
    const { objective, statement, theory, hints, commonErrors, examples } = detail;
    const shared = { title, level, minutes, slug, objective, statement, theory: theory ?? "", hints, commonErrors };
    if ("project" in detail && detail.project) {
      const project = detail.project;
      const starter = project.files.find(file => file.path === project.entrypoint)!.content;
      trials.push({ ...shared, kind: "project", version: 1, project, starter, examples });
    }
    if (card.origin !== "training" || !("prompt" in detail)) continue;
    const training = { ...shared, statement: statement + "\n\n" + detail.prompt, version: card.version };
    if ("predictionProgram" in detail && detail.predictionProgram) {
      trials.push({ ...training, kind: "prediction", starter: "", program: detail.predictionProgram });
    } else if (card.mode === "Buscar un contraejemplo" && "starter" in detail && detail.starter) {
      trials.push({ ...training, kind: "counterexample", starter: detail.starter });
    }
  }
  if (trials.length !== 17) throw new Error("Revisa las modalidades de la vista previa.");
  return trials;
}
