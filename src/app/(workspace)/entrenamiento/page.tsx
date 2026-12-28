import { TrainingPreview } from "@/components/training-preview";
import { trainingSkills } from "@/lib/training-skills";
import { pathOptions } from "@/lib/path-navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { currentTraining, trainingContent } from "@/server/training/content";
import { trainingResult } from "@/server/execution/training";
import { TrainingWorkspace } from "@/components/training-workspace";
import { trainingGuide } from "../../../../content/python/learning-guides";

export const metadata = { title: "Modo infinito" };

export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ origen?: string; vista?: string; pagina?: string; sortear?: string }> }) {
  const { origen, vista, pagina, sortear } = await searchParams;
  const origin = pathOptions.find(path => path.slug === origen);
  const page = Math.max(1, Number.parseInt(pagina ?? "1", 10) || 1);
  const history = origen === "cuaderno" ? `/progreso?lenguaje=python&pagina=${page}#history-title`
    : origen === "historial"
    ? `/progreso/entrenamiento?vista=${vista === "favoritos" ? "favoritos" : "historial"}&pagina=${page}`
    : undefined;
  const { id: userId } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: currentTraining(userId) });
  const item = session && trainingContent(session);
  const backHref = origin ? "/rutas/" + origin.slug + "?lenguaje=python" : history ?? "/inicio";
  if (!session || !item || (session.solvedAt && sortear === "1")) {
    return <TrainingPreview key={userId + ":" + session?.id} source={{ userId, current: session?.id ?? null }} backHref={backHref}
      clearPreview={sortear ? "/entrenamiento" + (origin ? "?origen=" + origin.slug : "") : undefined} />;
  }
  const { id, code, revision, review, favorite } = session;
  const { title, level, task, approach, theory, runtimeMode, hints, commonError } = item;
  // En observación se envía el programa, no su salida, ni siquiera en el payload de React.
  const predictionProgram = approach?.mode === "Predecir" ? item.starter : undefined;
  const examples = predictionProgram ? [] : item.tests.filter(test => test.visible).map(({ input, expected }) => ({ input, expected }));
  return <TrainingWorkspace key={id} item={{
    id, userId, code, revision, review, favorite, title, level, task, approach, theory, runtimeMode, hints, commonError, examples, predictionProgram,
    guide: trainingGuide(item.id, item.version), solutionUsed: !!session.solutionUsed,
    backHref, family: item.family, skill: trainingSkills[item.skill], solved: !!session.solvedAt,
    result: await trainingResult(userId, id),
  }} />;
}
