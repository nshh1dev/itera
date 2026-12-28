import Link from "next/link";
import { Compass, History, NotebookPen, Star } from "lucide-react";
import { Foothills } from "@/components/landscape";
import { currentUser } from "@/server/auth";
import { trainingEntry } from "@/server/training/content";
import { openTraining } from "@/server/training/actions";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { languageNames, publicLanguage } from "@/lib/types";
import { exerciseHref } from "@/lib/path-navigation";
import { activeEdition } from "@/lib/python-curriculum";
import { exerciseSkillSummary } from "@/lib/exercise-skills";
import { ModeCover } from "./mode-cover";
import s from "./home.module.css";

export const metadata = { title: "Inicio" };

function RouteCover({ recommendation, catalog, language, paths, milestone, startingPoint, path }: Awaited<ReturnType<typeof getPracticeNavigation>>) {
  if (recommendation) {
    const { exercise, pathSlug, resume } = recommendation;
    const route = paths.find(item => item.slug === pathSlug);
    const continuing = resume || (route && path && path.completed > 0);
    const context = [resume ? "En progreso" : startingPoint, route?.title ?? "Práctica libre"].filter(Boolean).join(" · ");
    return <ModeCover mode="Rutas" context={context} title={exercise.title}
      note={activeEdition(catalog) ? exercise.description : exerciseSkillSummary(exercise) || exercise.description}
      action={{ href: exerciseHref(exercise.slug, language, pathSlug), label: continuing ? "Continuar" : "Empezar" }} />;
  }
  if (milestone === "main") {
    return <ModeCover mode="Rutas" title="Recorrido principal completado"
      note="Puedes seguir con estrategias y algoritmos o volver a tus rutas."
      action={{ href: "/rutas/un-paso-mas?lenguaje=python", label: "Profundización opcional" }} />;
  }
  if (milestone === "all") {
    return <ModeCover mode="Rutas" title="Cuatro rutas completadas"
      note="Elige un módulo para practicar de nuevo sin perder tu avance."
      action={{ href: "/rutas/un-paso-mas?lenguaje=python#path-readiness", label: "Repasar por módulo" }} />;
  }
  return <ModeCover mode="Rutas"
    title={catalog.length ? "Recorrido completado" : "Sin ejercicios disponibles"}
    note={catalog.length ? "Puedes repasar cualquier ruta." : "Tu primer ejercicio aparecerá aquí cuando esté disponible."}
    action={{ href: "/rutas", label: "Explorar rutas" }} />;
}

export default async function DashboardPage() {
  const user = await currentUser();
  const language = publicLanguage(user?.preference?.language);
  const navigation = await getPracticeNavigation(user?.id, language);
  const training = user && await trainingEntry(user.id, navigation.catalog);
  const canDraw = activeEdition(navigation.catalog);
  const progress = `/progreso?lenguaje=${language}`;
  const personal = (href: string) => user ? href : "/iniciar-sesion?volver=" + encodeURIComponent(href);

  return <section aria-label="Tu siguiente paso" className={s.scene}>
    <div className={s.hills}><Foothills /></div>
    <div className={s.sheet}>
      <p className={s.eyebrow}><Compass aria-hidden="true" />Cuaderno de {languageNames[language]}</p>
      <h1>¿Qué quieres hacer hoy?</h1>
      <div className={s.covers}>
        <RouteCover {...navigation} />
        <ModeCover mode="Modo infinito" title={training?.title ?? undefined}
          note={training?.title ? "Continúa con el código que dejaste."
            : !canDraw ? "Esta edición no tiene banco de entrenamiento."
            : "Practica con un reto al azar o elige nivel, tema y modalidad."}
          action={training ? { submit: openTraining.bind(null, null), label: training.label }
            : !user && canDraw ? { href: personal("/entrenamiento?sortear=1"), label: "Iniciar sesión" } : undefined} />
      </div>
      <nav aria-label="Mi cuaderno" className={s.book}>
        <Link href={personal(progress + "#history-title")}><History aria-hidden="true" />Historial</Link>
        <Link href={personal("/progreso/entrenamiento?vista=favoritos")}><Star aria-hidden="true" />Favoritos</Link>
        <Link href={personal(progress + "&apuntes=1#apuntes")}><NotebookPen aria-hidden="true" />Apuntes</Link>
      </nav>
      {!user && <p className={s.account}><Link href="/registro">Crea una cuenta local</Link> para guardar tu progreso.</p>}
      {!!user?.onboardingStep && <p className={s.account}><Link href="/bienvenida">Retomar mi bienvenida</Link></p>}
    </div>
  </section>;
}
