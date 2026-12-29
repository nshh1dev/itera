"use client";

import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Landscape } from "@/components/landscape";
import { BrowserFavorite } from "@/components/learning/browser-favorite";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { cardRef, visits, destination } from "@/lib/browser-learning";
import type { BrowserCard, BrowserModule, BrowserPath } from "@/lib/browser-trials";
import { activityKey } from "@/lib/browser-work";
import { TrailNavigation } from "../trail-navigation";

export function BrowserPathView({ path, modules, cards }: {
  path: BrowserPath; modules: BrowserModule[]; cards: BrowserCard[];
}) {
  const { data } = useBrowserRoute();
  const recent = visits(data?.entries ?? []).filter(visit => data?.started.has(activityKey(visit.ref)))
    .map(visit => destination(visit.ref, cards)).find(item => item?.pathSlug === path.slug);
  const favorites = new Set(data?.entries.flatMap(entry => entry.kind === "favorite" && entry.active ? [activityKey(entry.ref)] : []));
  const byId = new Map(cards.map(card => [card.id, card]));
  let position = 0;
  return <TrailNavigation>
    <header className="trail-cover">
      <Link prefetch={false} href="/rutas" className="trail-back"><ArrowLeft aria-hidden="true" />Rutas</Link>
      <p className="trail-label">{modules.length} módulos · {cards.length} ejercicios de prueba</p>
      <h1>{path.title}</h1>
      <p>{path.description}</p>
      <p className="trail-meta my-3">Guarda tu código, apuntes y favoritos. Los ejemplos no suman progreso.</p>
      <Link className="trail-action" prefetch={false} href={recent?.href ?? "/ejercicios/" + modules[0].slugs[0]}>
        {recent ? "Continuar · " + recent.title : "Empezar"}
      </Link>
      <div className="trail-landscape"><Landscape /></div>
    </header>
    <div className="trail-syllabus">{modules.map((unit, index) => <section key={unit.slug} className="route-module">
      <h2 className="route-module-name"><span className="trail-label">Módulo {index + 1}</span>{unit.title}</h2>
      <p className="trail-meta">{unit.objective}</p>
      <ol className="trail-steps">{unit.slugs.map(id => {
        const card = byId.get(id)!;
        const ref = cardRef(card);
        const href = "/ejercicios/" + id;
        return <li key={id} className="flex items-center">
          <Link id={"paso-" + id} className="trail-step min-w-0 flex-1 wrap-anywhere" href={href}
            prefetch={false} aria-current={recent?.href === href ? "step" : undefined}>
            <span className="trail-stop">{++position}</span>
            <span><strong>{card.title}</strong>
              <span className="trail-meta">{data?.started.has(activityKey(ref)) && <b>Con borrador · </b>}{card.objective} · {card.minutes} min</span>
            </span>
            <ChevronRight className="trail-arrow" aria-hidden="true" />
          </Link>
          <BrowserFavorite activity={ref} active={data ? favorites.has(activityKey(ref)) : undefined} title={card.title} />
        </li>;
      })}</ol>
    </section>)}</div>
  </TrailNavigation>;
}
