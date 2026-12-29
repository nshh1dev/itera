"use client";
import Link from "next/link";
import { Check, ChevronRight, Compass } from "lucide-react";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { exerciseState } from "@/lib/practice-navigation";
import type { BrowserPath } from "@/lib/browser-trials";
import { TrailNavigation } from "./trail-navigation";
import { Cordillera } from "./cordillera";
import "./routes.css";

export default function Routes({ paths, trials }: { paths: BrowserPath[]; trials: { slug: string; title: string; label: string }[] }) {
  const { steps, current, summary } = useBrowserRoute();
  return <TrailNavigation index>
    <header className="trail-cover">
      <p className="trail-label"><Compass aria-hidden="true" />Python · Prueba local</p>
      <h1>Rutas</h1>
      <p>Explora el catálogo y guarda tus borradores. Solo la excursión registra aciertos.</p>
      <Link className="trail-jump" prefetch={false} href="/diagnostico">Elegir con el diagnóstico opcional</Link>
      <Cordillera prefetch={false} stops={paths.map(path => ({ ...path, href: "/rutas/" + path.slug, suggested: false }))} />
    </header>
    <div className="path-index">
      <ol>{paths.map((path, i) => <li key={path.slug}>
        <Link href={"/rutas/" + path.slug} className="path-index-entry" prefetch={false}>
          <span className="trail-stop">{i + 1}</span>
          <div><h2>{path.title}</h2><p className="trail-meta">{path.description}</p></div>
          <ChevronRight className="trail-arrow" aria-hidden="true" />
        </Link>
      </li>)}</ol>
      <h2 className="pt-6">La excursión</h2>
      <p>{summary}</p>
      <ol>
      {steps.map((step, i) => <li key={step.slug} data-suggested={step === current || undefined}>
        <Link href={step.href} id={"paso-" + step.slug} className="path-index-entry" prefetch={false} aria-current={step === current ? "step" : undefined}>
          <span className="trail-stop" aria-hidden="true">{step.solved ? <Check /> : i + 1}</span>
          <div>
            <p className="trail-label">{step.mode === "PROGRAM" ? "Programa" : "Función"} · 4 min</p>
            <h2>{step.title}</h2>
            <p className="trail-meta">{step.objective}</p>
            <p className="mt-2 font-bold text-primary-text">{exerciseState(step)}</p>
          </div>
          <ChevronRight className="trail-arrow" aria-hidden="true" />
        </Link>
      </li>)}
      </ol>
    </div>
    <section aria-labelledby="ensayos" className="col-span-full mt-10">
      <h2 id="ensayos" className="text-2xl font-bold">Proyectos y retos de prueba</h2>
      <p className="mt-2 text-sm leading-6">Practica con ejemplos públicos. Tus borradores se guardan aparte y los resultados no suman progreso.</p>
      <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
        {trials.map(item => <li key={item.slug} className="border-t">
          <Link href={"/ejercicios/" + item.slug} id={"paso-" + item.slug} prefetch={false} className="flex items-center gap-3 py-4 hover:underline">
            <span className="flex-1 font-semibold"><span className="trail-label block">{item.label}</span>{item.title}</span>
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        </li>)}
      </ul>
    </section>
  </TrailNavigation>;
}
