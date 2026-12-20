import { redirect } from "next/navigation";
import { pathOptions } from "@/lib/path-navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { currentTraining, trainingContent } from "@/server/training";
import { trainingResult } from "@/server/execution/training";
import { TrainingWorkspace } from "@/components/training-workspace";

export const metadata = { title: "Entrenamiento" };

export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ origen?: string }> }) {
  const { origen } = await searchParams;
  const origin = pathOptions.find(path => path.slug === origen);
  const { id: userId } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: currentTraining(userId) });
  const item = session && trainingContent(session);
  if (!session || !item) redirect("/inicio");
  const { id, code, revision, review } = session;
  const { title, level, task, approach, theory, runtimeMode, hints, commonError } = item;
  // En observación se envía el programa, no su salida, ni siquiera en el payload de React.
  const predictionProgram = approach?.mode === "Predecir" ? item.starter : undefined;
  const examples = predictionProgram ? [] : item.tests.filter(test => test.visible).map(({ input, expected }) => ({ input, expected }));
  return <TrainingWorkspace key={id} item={{
    id, userId, code, revision, review, title, level, task, approach, theory, runtimeMode, hints, commonError, examples, predictionProgram,
    backHref: origin ? "/rutas/" + origin.slug + "?lenguaje=python" : "/inicio",
    result: await trainingResult(userId, id),
  }} />;
}
