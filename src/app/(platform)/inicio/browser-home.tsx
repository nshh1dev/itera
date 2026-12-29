"use client";
import Link from "next/link";
import { Compass, History, NotebookPen, Signpost, Star } from "lucide-react";
import { Foothills } from "@/components/landscape";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { destination, sessions, visits, type Listing } from "@/lib/browser-learning";
import { activityKey, needsCopy } from "@/lib/browser-work";
import { ModeCover } from "./mode-cover";
import s from "./home.module.css";

export function BrowserHome({ cards }: { cards: Listing[] }) {
  const { current, summary, data, steps } = useBrowserRoute();
  const entries = data?.entries ?? [];
  const latest = visits(entries).filter(item => item.ref.mode === "route" && data?.started.has(activityKey(item.ref)))
    .map(item => destination(item.ref, cards)).find(item => item && !steps.some(step => step.href === item.href && step.solved));
  const resume = latest ?? (current?.started ? current : undefined);
  const active = sessions(entries).find(item => item.status === "active");
  const training = active && destination(active.ref, cards);
  return <section className={s.scene} aria-label="Tu siguiente paso">
    <div className={s.hills}><Foothills /></div>
    <div className={s.sheet}>
      <p className={s.eyebrow}><Compass aria-hidden="true" />Cuaderno de Python · Prueba local</p>
      <h1>¿Qué quieres hacer hoy?</h1>
      <div className={s.covers}>
        <ModeCover prefetch={false} mode="Rutas" context={resume && "pathSlug" in resume && resume.pathSlug ? "Catálogo de prueba" : summary}
          title={resume?.title ?? current?.title ?? "¡Excursión completada!"}
          note={resume ? "Continúa donde lo dejaste." : "Prueba la excursión con seguimiento o explora las cuatro rutas de Python."}
          action={resume ? { href: resume.href, label: "Retomar" } : { href: "/rutas", label: "Ver mi ruta" }} />
        <ModeCover prefetch={false} mode="Modo infinito" title={training?.title}
          note={training ? "Continúa con el código que dejaste." : "Elige nivel, tema y modalidad para sortear un reto de práctica."}
          action={{ href: "/entrenamiento", label: training ? "Continuar reto" : "Elegir un reto" }} />
      </div>
      <nav aria-label="Mi cuaderno" className={s.book}>
        <Link prefetch={false} href="/progreso#historial"><History aria-hidden="true" />Historial</Link>
        <Link prefetch={false} href="/progreso#favoritos"><Star aria-hidden="true" />Favoritos</Link>
        <Link prefetch={false} href="/progreso#apuntes"><NotebookPen aria-hidden="true" />Apuntes</Link>
        <Link prefetch={false} href="/diagnostico"><Signpost aria-hidden="true" />Diagnóstico opcional</Link>
      </nav>
      <p className={s.account}>Usa datos de prueba. Si compartes equipo, usa un perfil de navegador por persona.
        {data && needsCopy(data.state) && <> Hay cambios en tu cuaderno. <Link prefetch={false} href="/configuracion">Descargar una copia</Link></>}</p>
    </div>
  </section>;
}
