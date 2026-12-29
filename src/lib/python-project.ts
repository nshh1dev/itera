import type { Json } from "./types";
import type { Observation } from "./evaluation";
import type { ProjectRequest } from "./python-protocol";
import {
  projectArtifactLimits, projectLimits, validateExpectedProjectFiles, validateProjectDefinition,
  validateProjectSnapshot, type ProjectDefinition, type ProjectFile,
} from "./project";

type Budget = { ms: number; bytes: number };
export type ProjectRunner = (request: ProjectRequest, budget: Budget) => Promise<Observation>;

// Una ejecución por intérprete. La segunda empieza con las mismas fuentes
// y únicamente los datos declarados. Nunca recibe expectativas del juez.
export async function observeProject(run: ProjectRunner, definition: ProjectDefinition, snapshot: ProjectFile[],
  input: Json, outputs: string[], tests = false): Promise<Observation> {
  const project = validateProjectDefinition(definition);
  const files = validateProjectSnapshot(project, snapshot);
  const entrypoint = tests ? project.testEntrypoint : project.entrypoint;
  if (!entrypoint || !entrypoint.endsWith(".py") || !project.entrypoint.endsWith(".py") ||
      (project.testEntrypoint && !project.testEntrypoint.endsWith(".py"))) throw new Error("Revisa la entrada del proyecto.");
  if (!tests && project.verifyPersistence && !Array.isArray(input)) throw new Error("La reapertura requiere una lista.");
  validateExpectedProjectFiles(project, outputs.map(path => ({ path, content: "" })));
  const budget = { ms: 3000, bytes: 65536 };
  const request: ProjectRequest = {
    mode: "PROJECT", entrypoint, tests, input: tests ? [] : input, files,
    limits: { ...projectArtifactLimits, sourceBytes: projectLimits.fileBytes },
  };
  async function invoke(sample: ProjectRequest): Promise<Observation> {
    const result = await run(sample, budget);
    if (result.state !== "done") return result;
    try {
      return { ...result, files: validateExpectedProjectFiles(project, result.files) };
    } catch { return { state: "invalid" }; }
  }
  const first = await invoke(request);
  if (tests || !project.verifyPersistence || first.state !== "done") return first;
  const restore = first.files!.filter(file => outputs.includes(file.path));
  // Un archivo imprevisto no debe desaparecer y producir un falso acierto.
  if (restore.length !== first.files!.length) return { state: "unsupported" };
  const next = await invoke({ ...request, input: [], restore });
  if (next.state !== "done") return next;
  return { ...first, duration: first.duration + next.duration, persistence: next.value, files: next.files };
}

// El cuaderno solo almacena los archivos editables. La plantilla decide los
// permisos y el contenido protegido, incluso después de cerrar la pestaña.
export function projectDraft(project: ProjectDefinition, edited?: ProjectFile[]) {
  if (!edited) return project.files;
  return validateProjectSnapshot(project, [...edited, ...project.files.filter(file => file.readOnly)]);
}
