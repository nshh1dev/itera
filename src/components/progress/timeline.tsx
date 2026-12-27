import Link from "next/link";
import { Infinity as InfinityIcon, Route } from "lucide-react";
import type { Language } from "@/lib/types";
import { exerciseHref } from "@/lib/path-navigation";
import type { getHistoryGroups } from "@/server/progress/history";
import { reopenTraining } from "@/server/training/actions";
import { Button } from "@/components/ui/button";
import { ActivityDate } from "./activity-date";
import { ExerciseHistory } from "./exercise-history";

type History = Awaited<ReturnType<typeof getHistoryGroups>>;

export function Timeline({ history, language, userId }: { history: History; language: Language; userId: string }) {
  const source = { current: history.training.current, page: history.page, favorites: false, journal: true };
  return <ol className="mt-6 border-l border-border pl-6">
    {history.entries.map(entry => {
      const route = entry.mode === "route";
      const Icon = route ? Route : InfinityIcon;
      return <li key={route ? `route-${entry.exercise.id}` : `practice-${entry.id}`} className="relative pb-5">
        <span className="absolute top-0 -left-6 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-selection text-primary-text">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <p className="flex min-h-7 flex-wrap items-center gap-x-3 text-sm">
          <strong className="text-primary-text">{route ? "Rutas" : "Modo infinito"}</strong>
          <ActivityDate date={entry.date} showTime />
        </p>
        {route ? entry.summary
          ? <ExerciseHistory key={userId} userId={userId} {...entry.summary} exerciseId={entry.exercise.id}
            title={entry.exercise.title} slug={entry.exercise.slug} language={language} solved={entry.exercise.solved} pathSlug={entry.pathSlug} />
          : <div className="px-3 py-2">
            <Link className="text-link font-bold" href={exerciseHref(entry.exercise.slug, language, entry.pathSlug)}>{entry.exercise.title}</Link>
            <p className="text-sm text-muted-foreground">{entry.exercise.solved ? "Resuelto" : entry.exercise.started ? "Borrador guardado, sin intentos todavía" : "Visitado, sin intentos todavía"}</p>
          </div>
          : <article className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div>
              <h3 className="font-bold"><Link className="text-link" href={`/progreso/entrenamiento?practica=${encodeURIComponent(entry.id)}`}>{entry.title}</Link></h3>
              <p className="text-sm text-muted-foreground">
                {entry.solved ? "Superado" : entry.id === source.current ? "Pendiente" : "Saltado"}
                {entry.review && " · Repaso"} · {entry.checks} {entry.checks === 1 ? "comprobación" : "comprobaciones"}
              </p>
            </div>
            {entry.available ? <form action={reopenTraining.bind(null, source, entry.id, "resume")}>
              <Button type="submit" variant="outline" size="sm">{entry.solved ? "Abrir práctica" : "Retomar reto"}</Button>
            </form> : <span className="text-sm">Reto retirado</span>}
          </article>}
      </li>;
    })}
  </ol>;
}
