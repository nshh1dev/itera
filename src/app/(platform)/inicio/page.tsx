import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { currentUser } from "@/server/auth";
import { getPracticeNavigation } from "@/server/practice-navigation";
import { languageNames, publicLanguage } from "@/lib/types";
import { exerciseHref } from "@/lib/learning-paths";
import { exerciseSkillSummary } from "@/lib/exercise-skills";
import { ActivityDate } from "@/components/activity-date";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Inicio" };
export default async function DashboardPage() {
  const user = await currentUser();
  const { recommendation, language, catalog, path, recent } = await getPracticeNavigation(user?.id, publicLanguage(user?.preference?.language));
  const progressHref = `/progreso?lenguaje=${language}`;
  const complete = catalog.length > 0 && catalog.every(exercise => exercise.solved);
  return <div className="page-container">
    <p className="home-greeting">{user ? `Hola, ${user.name.split(" ")[0]}.` : "Empieza a practicar."}</p>
    <div className="home-grid">
      <section className="home-next" aria-labelledby="home-next-title">
        {recommendation ? <>
          <p className="home-kicker">{languageNames[language]}{path && <> · {path.title}</>}</p>
          <h1 id="home-next-title" className="home-title">{recommendation.exercise.title}</h1>
          <p className="home-meta">{exerciseSkillSummary(recommendation.exercise)} · {recommendation.exercise.minutes} min</p>
          <Button asChild size="lg" className="home-cta"><Link href={exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug)}>{recommendation.resume ? "Continuar" : "Empezar"}<ArrowRight aria-hidden="true" /></Link></Button>
        </> : <>
          <h1 id="home-next-title" className="home-title">{complete ? "Todo el catálogo completado" : "Todavía no hay ejercicios"}</h1>
          <p className="home-meta">{complete ? "Puedes repasar una ruta." : "Tu siguiente ejercicio aparecerá aquí cuando esté disponible."}</p>
          <Button asChild size="lg" className="home-cta"><Link href="/rutas">Explorar rutas<ArrowRight aria-hidden="true" /></Link></Button>
        </>}
      </section>
      <aside className="home-side">
        {path && path.total > 0 && <section aria-labelledby="home-progress-title">
          <h2 id="home-progress-title" className="home-side-title">{path.title}</h2>
          <Link href={progressHref} className="home-progress" aria-label={`Progreso de ${path.title}: ${path.completed} de ${path.total} ejercicios completados`}>
            <span className="progress-track" aria-hidden="true"><span className="progress-fill" style={{ width: `${Math.min(100, path.completed / path.total * 100)}%` }} /></span>
            <span className="home-progress-caption">{path.completed} de {path.total} ejercicios</span>
          </Link>
        </section>}
        {user && <section aria-labelledby="recent-title">
          <div className="home-side-heading"><h2 id="recent-title" className="home-side-title">Actividad reciente</h2>{recent.length > 0 && <Link href={progressHref} className="home-quiet-link">Ver todo</Link>}</div>
          {recent.length ? <ul className="home-recent">{recent.map(exercise => <li key={exercise.id}>
            <Link href={exerciseHref(exercise.slug, language)} className="home-recent-row">
              <span>{exercise.title}</span>
              {exercise.lastActivityAt && <ActivityDate date={exercise.lastActivityAt} />}
            </Link>
          </li>)}</ul> : <p className="home-empty">Sin actividad reciente.</p>}
        </section>}
        {!!user?.onboardingStep && <Link href="/bienvenida" className="home-quiet-link">Retomar mi bienvenida</Link>}
        {!user && <p className="home-empty"><Link href="/registro" className="home-quiet-link">Crea una cuenta local</Link> para guardar tu progreso.</p>}
      </aside>
    </div>
  </div>;
}
