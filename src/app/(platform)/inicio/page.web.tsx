"use client";
import { Compass } from "lucide-react";
import { Foothills } from "@/components/landscape";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { ModeCover } from "./mode-cover";
import s from "./home.module.css";

export default function Home() {
  const { current, summary } = useBrowserRoute();
  return <section className={s.scene} aria-label="Tu siguiente paso">
    <div className={s.hills}><Foothills /></div>
    <div className={s.sheet} style={{ maxWidth: "48rem" }}>
      <p className={s.eyebrow}><Compass aria-hidden="true" />Cuaderno de Python · Prueba local</p>
      <h1>Prepara la excursión</h1>
      <div>
        <ModeCover mode="Rutas" context={summary}
          title={current?.title ?? "¡Ruta completada!"}
          note={current?.objective ?? "Puedes volver a los dos ejercicios y revisar tu código."}
          action={{ href: current?.started ? current.href : "/rutas", label: current?.started ? "Retomar" : "Ver mi ruta" }} />
        <p className="mt-5 text-muted-foreground">Tu trabajo se guarda en este navegador. Usa datos de prueba y un perfil propio si compartes el equipo.</p>
      </div>
    </div>
  </section>;
}
