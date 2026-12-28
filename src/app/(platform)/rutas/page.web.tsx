"use client";
import Link from "next/link";
import { Check, ChevronRight, Compass } from "lucide-react";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { exerciseState } from "@/lib/practice-navigation";
import { TrailNavigation } from "./trail-navigation";
import { Cordillera } from "./cordillera";
import "./routes.css";

export default function Routes() {
  const { steps, current, summary } = useBrowserRoute();
  return <TrailNavigation index>
    <header className="trail-cover">
      <p className="trail-label"><Compass aria-hidden="true" />La excursión · Python</p>
      <h1>Rutas</h1>
      <p>{summary}</p>
      <Cordillera stops={steps.map(step => ({ ...step, suggested: current === step }))} />
    </header>
    <ol className="path-index">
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
  </TrailNavigation>;
}
