import { Foothills } from "@/components/landscape";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Compass, History, Star } from "lucide-react";
import { currentUser } from "@/server/auth";
import { trainingEntry } from "@/server/training/content";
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
import { ModeCover } from "./mode-cover";
import s from "./home.module.css";

export const metadata = { title: "Inicio" };
export default async function DashboardPage() {
  const user = await currentUser();
  const language = publicLanguage(user?.preference?.language);
  const [{ recommendation, catalog, path, paths, recent, milestone, startingPoint }, activity] = await Promise.all([
    getPracticeNavigation(user?.id, language),
    user ? getReviewActivity(user.id, language) : null,
  ]);
  const review = activity ? getReviews(catalog, activity).reviews[0] : undefined;
  const training = user && await trainingEntry(user.id, catalog);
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

  const nextHref = recommendation && exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug);
  const objective = (exercise: typeof catalog[number]) => structure && official.includes(exercise)
    ? exercise.description : exerciseSkillSummary(exercise) || exercise.description;
  const historyHref = progressHref + "#history-title";
  const favoritesHref = "/progreso/entrenamiento?vista=favoritos";
  const personal = (href: string) => user ? href : "/iniciar-sesion?volver=" + encodeURIComponent(href);

  return <>
    <section aria-label="Tu siguiente paso">
      <div className={s.scene}>
        <div className={s.hills}><Foothills /></div>
        <div className={s.sheet}>
          <p className={s.eyebrow}><Compass aria-hidden="true" />Cuaderno de {languageNames[language]}</p>
          <h1>¿Qué quieres hacer hoy?</h1>
          <div className={s.covers}>
            <ModeCover mode="Rutas"
              progress={user && official.length ? `${solved} de ${official.length} superados` : undefined}
              note={continuing && recommendation
                ? `${recommendation.resume ? "En progreso" : "Siguiente paso"} · ${recommendation.exercise.title}`
                : milestone || complete ? "Vuelve a tus ejercicios para repasar."
                : !catalog.length ? "Aún no hay ejercicios publicados."
                : "Aprende paso a paso, desde tu primera línea de código."}
              action={continuing && nextHref
                ? { href: nextHref, label: "Continuar" }
                : { href: "/rutas", label: "Ver recorrido" }}
            />
            <ModeCover mode="Modo infinito"
              note={!structure ? "Esta edición no tiene banco de entrenamiento."
                : !user ? "Entra con tu cuenta para practicar con retos según tu avance."
                : !training ? "Para abrir tu primer reto, completa los dos primeros ejercicios de Desde cero."
                : training.title ? `Tu reto · ${training.title}`
                : "Practica a tu ritmo sin cambiar el progreso de tus rutas."}
              action={!structure ? undefined
                : !user ? { href: personal("/inicio"), label: "Iniciar sesión" }
                : !training ? { href: "/rutas/desde-cero?lenguaje=python", label: "Ver primeros pasos" }
                : { submit: openTraining.bind(null, null), label: training.label }}
            />
          </div>
          <nav aria-label="Mi cuaderno" className={s.book}>
            <Link href={progressHref}><BookOpen aria-hidden="true" />Progreso</Link>
            <Link href={personal(historyHref)}><History aria-hidden="true" />Historial</Link>
            <Link href={personal(favoritesHref)}><Star aria-hidden="true" />Favoritos</Link>
          </nav>
        </div>
      </div>

      <div className={`page-container ${s.next}`}>
        <div>
          <p className={s.context}>
            {user ? startingPoint ?? (recommendation?.resume ? "Retoma tu ejercicio" : "Tu recorrido") : "Empieza a practicar"}
            {" · "}{languageNames[language]}
            {recommendation && <> · {route && path
              ? `${path.title} · ${path.completed} de ${path.total} completados` : "Práctica libre"}</>}
          </p>
          {recommendation ? <>
            <h2>{recommendation.exercise.title}</h2>
            <p><strong>Objetivo de esta sesión</strong> · {objective(recommendation.exercise)}</p>
            <p className={s.meta}>{recommendation.resume && "En progreso · "}{levelNames[recommendation.exercise.level]} · {recommendation.exercise.minutes} min</p>
          </> : milestone ? <>
            <h2>{milestone === "main" ? "Recorrido principal completado" : "Cuatro rutas completadas"}</h2>
            <p>{milestone === "main" ? "Ya completaste las tres primeras rutas. Puedes repasar o profundizar en estrategias y algoritmos." : "Elige un módulo para volver a practicar. Tu progreso se conserva."}</p>
          </> : <>
            <h2>{complete ? "Catálogo completado" : "Sin ejercicios disponibles"}</h2>
            <p>{complete ? "Puedes repasar cualquier ruta." : "Tu siguiente ejercicio aparecerá aquí cuando esté disponible."}</p>
          </>}
        </div>
        <div className={s.links}>
          {nextHref && !continuing && <Button asChild size="lg"><Link href={nextHref}>Empezar<ArrowRight aria-hidden="true" /></Link></Button>}
          {recommendation?.pathSlug && <Link href={`/rutas/${recommendation.pathSlug}?lenguaje=${language}`} className="home-text-link">Ver la ruta completa</Link>}
          {milestone && !recommendation && <>
            <Button asChild size="lg"><Link href={`/rutas/${milestone === "main" ? "pensar-en-soluciones" : "un-paso-mas"}?lenguaje=python#path-readiness`}>Repasar por módulo<ArrowRight aria-hidden="true" /></Link></Button>
            {milestone === "main" && <Link href="/rutas/un-paso-mas?lenguaje=python" className="home-text-link">Profundización opcional: Ve un paso más allá</Link>}
          </>}
          {!recommendation && <Link href="/rutas" className="home-text-link">Explorar rutas</Link>}
          {user && <Link href="/progreso/entrenamiento" className="home-text-link">Historial de entrenamiento</Link>}
        </div>
      </div>
    </section>
    <div className={`page-container ${s.activity}`}>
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
                <span className="home-next-copy"><span className="home-next-name">{exercise.title}</span><span className="home-next-desc">{objective(exercise)}</span></span>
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
    </div>
  </>;
}
