"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronRight, CodeXml, Compass, History, Infinity as InfinityIcon, Map, Moon, Star, Sun } from "lucide-react";
import { Foothills, Landscape } from "./landscape";
import { Draw } from "./controls";
import { Text } from "./guide";
import { blank, choose, ids, initial, modules, pending, proposals, proposed, session, skills, steps, tags, training, type Id, type Lessons, type Session, type Step } from "./model";
import { Workshop } from "./workshop";
import s from "./prototype.module.css";

const storageKey = "itera:prototipo:atlas:1";
const pages = ["inicio", "rutas", "infinito", "progreso", "historial", "favoritos", ...ids] as const;
type Screen = typeof pages[number];
type View = { state: Session; lessons: Lessons };
const go = (screen: Screen) => { location.hash = screen; };
function currentPage(): Screen {
  if (location.hash === "#explorar") return "rutas";
  return pages.find(page => page === location.hash.slice(1)) ?? "inicio";
}
function restore() {
  try {
    return session.parse(JSON.parse(sessionStorage.getItem(storageKey) ?? "null"));
  } catch { return { ...initial, dark: window.matchMedia("(prefers-color-scheme: dark)").matches }; }
}
function visit(state: Session, screen: Screen): Session {
  if (screen === "infinito") return choose(state, proposed(state));
  const id = ids.find(id => id === screen);
  if (!id) return state;
  return training(id) ? choose(state, id, true) : { ...state, route: id };
}

function Header({ screen, dark, toggle }: { screen: Screen; dark: boolean; toggle: () => void }) {
  const lesson = ids.find(id => id === screen);
  const routes = screen === "rutas" || (lesson && !training(lesson));
  const infinite = screen === "infinito" || (lesson && training(lesson));
  return <header className={s.header}>
    <a href="#inicio" aria-label="Inicio" title="Inicio" className={s.brand}><CodeXml /><span>itera<strong>.</strong></span></a>
    {screen !== "inicio" && <nav aria-label="Principal" className={s.modes}>
      <a href="#rutas" aria-current={routes ? "page" : undefined}><Map />Rutas</a>
      <a href="#infinito" aria-current={infinite ? "page" : undefined}><InfinityIcon />Modo infinito</a>
    </nav>}
    <nav className={s.book} aria-label="Mi cuaderno">
      <a href="#progreso" aria-current={screen === "progreso" ? "page" : undefined}><BookOpen />Progreso</a>
      <a href="#historial" aria-current={screen === "historial" ? "page" : undefined}><History />Historial</a>
      <a href="#favoritos" aria-current={screen === "favoritos" ? "page" : undefined}><Star />Favoritos</a>
    </nav>
    <button className={s.icon} aria-label={dark ? "Usar tema claro" : "Usar tema oscuro"} onClick={toggle}>{dark ? <Sun /> : <Moon />}</button>
  </header>;
}

function Home({ lessons, state, step, completed }: View & { step?: Step; completed: number }) {
  const current = proposals(state)[0];
  return <>
    <div className={s.hills}><Foothills /></div>
    <p className={s.eyebrow}><Compass /> Cuaderno de Python</p>
    <h1>¿Qué quieres hacer hoy?</h1>
    <div className={s.covers}>
      <a className={s.cover} href="#rutas" aria-labelledby="routes-title" aria-describedby="routes-note">
        <div className={s.art}><Landscape /></div>
        <div className={s.coverText}>
          <div className={s.line}><h2 id="routes-title">Rutas</h2><small>{completed} de {steps.length} superados</small></div>
          <p id="routes-note">{!step ? "Completaste el recorrido de muestra." : state.route
            ? `${state.work[step]?.code !== undefined ? "Tu borrador" : "Siguiente paso"} · ${lessons[step].title}`
            : "Aprende paso a paso, desde tu primera línea de código."}</p>
          <span className={s.enter}>{state.route ? "Ver mi recorrido" : "Ver recorrido"} <ArrowRight /></span>
        </div>
      </a>
      <a className={s.cover} href="#infinito" aria-labelledby="infinite-title" aria-describedby="infinite-note">
        <div className={s.art}><Landscape night /></div>
        <div className={s.coverText}>
          <h2 id="infinite-title">Modo infinito</h2>
          <p id="infinite-note">{current ? `${state.recent.includes(current) ? "Tu reto" : "Propuesta"} · ${lessons[current].title}` : "Practica a tu aire con retos de distintos niveles."}</p>
          <span className={s.enter}>Ver reto <ArrowRight /></span>
        </div>
      </a>
    </div>
  </>;
}

function RouteMap({ lessons, state, step, completed }: View & { step?: Step; completed: number }) {
  return <div className={s.spread}>
    <div>
      <p className={s.eyebrow}><Map /> Rutas · Python</p>
      <h1>Tu recorrido</h1>
      <p>{step ? `${completed} de ${steps.length} ejercicios superados` : "¡Completaste el recorrido! Puedes volver a cualquier paso."}</p>
      <div className={s.illustration}><Landscape /></div>
    </div>
    <div className={s.trail}>
      {modules.map((unit, index) => <section key={unit.name}>
        <p className={s.eyebrow}>Etapa {index + 1} · {unit.topic}</p>
        <h2>{unit.name}</h2>
        <ol>{unit.steps.map(id => {
          const work = state.work[id];
          const active = step === id;
          const started = work?.code !== undefined || !!work?.attempts;
          return <li key={id}>
            <a href={`#${id}`} id={`lesson-${id}`} aria-current={active ? "step" : undefined}>
              <span className={s.stop}>{work?.solved ? <Check aria-label="Superado" /> : steps.indexOf(id) + 1}</span>
              <span className={s.name}>{lessons[id].title}<small>{skills[id]} · {lessons[id].minutes} min</small></span>
              {active ? <span className={s.enter}>{started || completed ? "Continuar" : "Empezar"}<ArrowRight /></span> : <ChevronRight />}
            </a>
          </li>;
        })}</ol>
      </section>)}
    </div>
  </div>;
}

function Preview({ state, lessons, update }: View & { update: (change: Partial<Session>) => void }) {
  const id = proposed(state);
  const { title, task, minutes } = lessons[id];
  const { level, topic, mode } = tags(id);
  const resume = state.recent.includes(id);
  const done = state.work[id]?.solved;
  return <div className={s.spread}>
    <div className={s.previewArt}><Landscape night={id !== "T81"} /></div>
    <section className={s.preview}>
      <div aria-live="polite">
        <p className={s.eyebrow}><InfinityIcon /> Modo infinito · {done ? "Resuelto" : resume ? "En curso" : "Vista previa"}</p>
        <h1>{title}</h1>
        <p className={s.meta}>{level} · {topic} · {mode} · {minutes} min</p>
        <Text value={task.split("\n\n")[0]} />
      </div>
      <div className={s.actions}>
        <a href={`#${id}`} className={s.primary}>{done ? "Revisar reto" : resume ? "Retomar reto" : "Empezar reto"} <ArrowRight /></a>
        <Draw state={state} lessons={lessons} update={update} />
      </div>
    </section>
  </div>;
}

function Notebook({ state, lessons, screen, completed }: View & { screen: Screen; completed: number }) {
  const history = state.recent.filter(id => screen !== "favoritos" || state.work[id]?.favorite);
  const progress = screen === "progreso";
  return <div className={s.spread}>
    <div>
      <p className={s.eyebrow}>Cuaderno de Python</p>
      <h1>{progress ? "Mi progreso" : screen === "historial" ? "Historial" : "Favoritos"}</h1>
      {progress && <p>Rutas · {completed} de {steps.length} ejercicios superados</p>}
      <div className={s.illustration}><Landscape night={!progress} /></div>
    </div>
    <section className={s.journal}>
      <h2>Modo infinito</h2>
      {history.map(id => {
        const work = state.work[id] ?? blank;
        const status = work.solved ? "Resuelto" : id === proposed(state) ? "En curso" : "Saltado";
        const help = work.solved ? work.solvedWithHelp ? " · Con solución consultada" : " · Sin consultar la solución" : "";
        return <a key={id} id={`lesson-${id}`} href={`#${id}`}>
          <span className={s.name}>{progress ? skills[id] : lessons[id].title}
            <small>{progress ? `${work.attempts} intentos · ${work.errors} fallos${help}` : `${status} · ${tags(id).level}`}</small>
          </span>
          {work.favorite && <Star fill="currentColor" aria-label="Favorito" />}<ChevronRight />
        </a>;
      })}
      {!history.length && <p>{screen === "favoritos" ? "Marca la estrella en un reto para encontrarlo aquí." : "Aún no has empezado ningún reto."}</p>}
    </section>
  </div>;
}

export function Prototype({ lessons }: { lessons: Lessons }) {
  const [screen, setScreen] = useState<Screen>("inicio");
  const [state, setState] = useState<Session>();
  const [volatile, setVolatile] = useState(false);
  const lastLesson = useRef<Id | null>(null);
  useEffect(() => {
    function navigate() {
      // El enlace global «Saltar al contenido» no es una pantalla de la muestra.
      if (location.hash === "#main-content" && document.querySelector(`.${s.root}`)) return;
      const page = currentPage();
      setState(previous => visit(previous ?? restore(), page));
      setScreen(page);
    }
    navigate();
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    if (!state) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { queueMicrotask(() => setVolatile(true)); }
  }, [state]);
  const ready = !!state;
  useLayoutEffect(() => {
    if (!ready) return;
    const item = document.getElementById(`lesson-${lastLesson.current}`);
    lastLesson.current = ids.find(id => screen === id) ?? null;
    window.scrollTo(0, 0);
    (item ?? document.getElementById("main-content"))?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: "nearest" });
  }, [ready, screen]);
  if (!state) return <main id="main-content">Preparando el prototipo…</main>;
  const update = (change: Partial<Session>) => setState(previous => previous && ({ ...previous, ...change }));
  const id = ids.find(id => id === screen);
  const step = state.route && !state.work[state.route]?.solved ? state.route : pending(state, state.route);
  const completed = steps.filter(id => state.work[id]?.solved).length;
  const view = { lessons, state };
  return <div className={s.root} data-night={state.dark} data-workshop={!!id}>
    <Header screen={screen} dark={state.dark} toggle={() => update({ dark: !state.dark })} />
    <main id="main-content" tabIndex={-1} className={id ? s.desk : s.page}>
      {volatile && <p role="alert">El navegador no permite guardar la muestra. Al recargar se perderán los cambios.</p>}
      {screen === "inicio" && <Home {...view} step={step} completed={completed} />}
      {screen === "rutas" && <RouteMap {...view} step={step} completed={completed} />}
      {screen === "infinito" && <Preview {...view} update={update} />}
      {(screen === "progreso" || screen === "historial" || screen === "favoritos") && <Notebook {...view} screen={screen} completed={completed} />}
      {id && <Workshop key={id} id={id} {...view} update={update} go={go} />}
      {!id && <footer>Prototipo local · Sorteo, evaluación y progreso simulados. {volatile ? "Sin guardado." : "Solo se guarda en esta pestaña."}</footer>}
    </main>
  </div>;
}
