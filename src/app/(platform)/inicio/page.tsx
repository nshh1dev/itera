import { Panorama } from "@/components/panorama";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { currentUser } from "@/server/auth";
import { trainingLabel } from "@/server/training/content";
import { openTraining } from "@/server/training/actions";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { getReviewActivity, getReviews } from "@/server/progress/reviews";
import { levelNames, languageNames, publicLanguage } from "@/lib/types";
import { exerciseHref } from "@/lib/learning-paths";
import { isOptionalStep, officialCatalog } from "@/lib/language-curriculum";
import { publishedStructure } from "@/lib/python-curriculum";
import { exerciseSkillSummary } from "@/lib/exercise-skills";
import { ActivityDate } from "@/components/progress/activity-date";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Inicio" };
export default async function DashboardPage() {
  const user = await currentUser();
  const language = publicLanguage(user?.preference?.language);
  const [{ recommendation, catalog, path, paths, recent, milestone }, activity] = await Promise.all([
    getPracticeNavigation(user?.id, language),
    user ? getReviewActivity(user.id, language) : null,
  ]);
  const review = activity ? getReviews(catalog, activity).reviews[0] : undefined;
  const label = user && await trainingLabel(user.id, catalog);
  const training = label && <form action={openTraining.bind(null, null)}>
    <Button variant={milestone === "all" ? "default" : "outline"} type="submit">{label}</Button>
  </form>;
  const progressHref = `/progreso?lenguaje=${language}`;
  const complete = catalog.length > 0 && catalog.every(exercise => exercise.solved);
  const official = officialCatalog(catalog);
  const solved = official.filter(exercise => exercise.solved).length;
  const started = official.filter(exercise => exercise.started && !exercise.solved).length;
  const recIndex = recommendation ? catalog.findIndex(exercise => exercise.id === recommendation.exercise.id) : -1;
  const structure = publishedStructure(catalog);
  const optional = recommendation && isOptionalStep(recommendation.exercise.slug, structure);
  const nextExercises = catalog.slice(recIndex + 1).filter(exercise => !exercise.solved && (optional || !isOptionalStep(exercise.slug, structure))).slice(0, 4);
  const route = paths.find(item => item.slug === recommendation?.pathSlug);
  const continuing = recommendation?.resume || (route && path && path.completed > 0);

  return <div className="page-container home-page">
    <div className="home-spread">
    <section className="home-hero" aria-label="Tu siguiente paso">
      <p className="home-eyebrow">
        {user ? `Hola, ${user.name.split(" ")[0]}` : "Empieza a practicar"}
        <span aria-hidden="true"> — </span>{languageNames[language]}
        {recommendation && <><span aria-hidden="true"> · </span>{route && path
          ? `${path.title} · ${path.completed} de ${path.total} completados` : "Práctica libre"}</>}
      </p>
      {recommendation ? <>
        <h1 className="home-title">{recommendation.exercise.title}</h1>
        <p className="home-lead"><span className="block text-sm font-bold text-primary-text">Objetivo de esta sesión</span>{exerciseSkillSummary(recommendation.exercise) || recommendation.exercise.description}</p>
        <div className="home-actions">
          <Button asChild size="lg" className="home-cta"><Link href={exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug)}>{continuing ? "Continuar" : "Empezar"}<ArrowRight aria-hidden="true" /></Link></Button>
          {training}
          {recommendation.pathSlug && <Link href={`/rutas/${recommendation.pathSlug}?lenguaje=${language}`} className="home-text-link">Ver la ruta completa</Link>}
        </div>
        <p className="home-meta">{recommendation.resume && <strong className="text-primary-text">En progreso · </strong>}{levelNames[recommendation.exercise.level]} · {recommendation.exercise.minutes} min</p>
      </> : milestone ? <>
        <h1 className="home-title">{milestone === "main" ? "Recorrido principal completado" : "Cuatro rutas completadas"}</h1>
        <p className="home-lead">{milestone === "main" ? "Ya completaste las tres primeras rutas. Puedes repasar o profundizar en estrategias y algoritmos." : "Elige un módulo para volver a practicar. Tu progreso se conserva."}</p>
        <div className="home-actions">
          {training}
          <Button asChild size="lg" variant={training ? "outline" : "default"} className="home-cta"><Link href={`/rutas/${milestone === "main" ? "pensar-en-soluciones" : "un-paso-mas"}?lenguaje=python#path-readiness`}>Repasar por módulo<ArrowRight aria-hidden="true" /></Link></Button>
          {training && <Link href="/progreso/entrenamiento" className="home-text-link">Historial de entrenamiento</Link>}
          {milestone === "main" && <Link href="/rutas/un-paso-mas?lenguaje=python" className="home-text-link">Profundización opcional: Ve un paso más allá</Link>}
          <Link href="/rutas" className="home-text-link">Explorar rutas</Link>
        </div>
      </> : <>
        <h1 className="home-title">{complete ? "Catálogo completado" : "Sin ejercicios disponibles"}</h1>
        <p className="home-lead">{complete ? "Puedes repasar cualquier ruta." : "Tu siguiente ejercicio aparecerá aquí cuando esté disponible."}</p>
        <div className="home-actions"><Button asChild size="lg" className="home-cta"><Link href="/rutas">Explorar rutas<ArrowRight aria-hidden="true" /></Link></Button></div>
      </>}
    </section>

    <Panorama />
    </div>
    {review && <Link className="home-next-row mt-6 border-t" href={exerciseHref(review.exercise.slug, language) + "&repaso=1"}>
      <span className="home-next-copy"><span className="text-sm font-bold text-primary-text">Repaso sugerido · {review.reason}</span>
        <span className="home-next-name">{review.exercise.title}</span></span>
      <span className="home-next-meta">{review.exercise.minutes} min</span><ArrowRight aria-hidden="true" className="home-next-arrow" />
    </Link>}
    <dl className="home-stats">
      <div><dt>Resueltos</dt><dd>{solved}<span> / {official.length}</span></dd></div>
      <div><dt>En progreso</dt><dd>{started}</dd></div>
      <div><dt>{user && path && path.total > 0
        ? <Link className="text-link" href={progressHref} aria-label={`Progreso de ${path.title}: ${path.completed} de ${path.total} ejercicios completados`}>{path.title}<ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        : path?.title ?? "Ruta"}</dt><dd>{path ? `${path.completed} / ${path.total}` : "—"}</dd></div>
    </dl>

    <div className="home-sections">
      <section aria-labelledby="home-next-title">
        <div className="home-section-heading"><h2 id="home-next-title">A continuación</h2>{catalog.length > 0 && <Link href={`/ejercicios?lenguaje=${language}`} className="home-text-link">Ver catálogo<ArrowUpRight aria-hidden="true" /></Link>}</div>
        {nextExercises.length ? <ol className="home-next-list">{nextExercises.map((exercise) => (
          <li key={exercise.id}>
            <Link href={exerciseHref(exercise.slug, language, route?.items.some(item => item.exerciseId === exercise.id) ? route.slug : undefined)} className="home-next-row">
              <span className="home-next-number" aria-hidden="true">{String(exercise.order + 1).padStart(2, "0")}</span>
              <span className="home-next-copy"><span className="home-next-name">{exercise.title}</span><span className="home-next-desc">{exerciseSkillSummary(exercise)}</span></span>
              <span className="home-next-meta">{exercise.minutes} min</span>
              <ArrowRight className="home-next-arrow" aria-hidden="true" />
            </Link>
          </li>))}</ol>
        : <p className="home-empty">{catalog.length ? "No quedan ejercicios pendientes en este orden." : "Aún no hay ejercicios publicados."}</p>}
      </section>

      <section aria-labelledby="recent-title">
        <div className="home-section-heading"><h2 id="recent-title">Actividad reciente</h2>{recent.length > 0 && <Link href={progressHref} className="home-text-link">Ver todo<ArrowUpRight aria-hidden="true" /></Link>}</div>
        {user ? recent.length ? <ul className="home-recent-list">{recent.map(exercise => (
          <li key={exercise.id}>
            <Link href={exerciseHref(exercise.slug, language)} className="home-recent-row2">
              <span>{exercise.title}</span>
              {exercise.lastActivityAt && <ActivityDate date={exercise.lastActivityAt} />}
            </Link>
          </li>))}</ul> : <p className="home-empty">{recommendation?.resume ? "Tu ejercicio en progreso está destacado arriba." : `Todavía no hay actividad en ${languageNames[language]}.`}</p>
        : <p className="home-empty"><Link href="/registro" className="home-text-link">Crea una cuenta local</Link> para guardar tu progreso.</p>}
        {!!user?.onboardingStep && <p className="home-empty home-onboarding"><Link href="/bienvenida" className="home-text-link">Retomar mi bienvenida</Link></p>}
      </section>
    </div>
  </div>;
}
