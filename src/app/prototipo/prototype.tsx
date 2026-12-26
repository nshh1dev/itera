"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronRight, CodeXml, Compass, History, House, Infinity as InfinityIcon, Map, Moon, Search, Star, Sun } from "lucide-react";
import { Landscape } from "./landscape";
import { Draw } from "./controls";
import { blank, draw, ids, initial, modules, pending, session, skills, steps, tags, training, type Id, type Lessons, type Session } from "./model";
import { Workshop } from "./workshop";
import s from "./prototype.module.css";

const storageKey = "itera:prototipo:atlas:1";
const pages = ["inicio", "rutas", "explorar", "progreso", "historial", "favoritos", ...ids] as const;
type Screen = typeof pages[number];
const go = (screen: Screen) => { location.hash = screen; };
function currentPage() {
  return pages.find(page => page === location.hash.slice(1)) ?? "inicio";
}
function restore() {
  try {
    return session.parse(JSON.parse(sessionStorage.getItem(storageKey) ?? "null"));
  } catch { return { ...initial, dark: window.matchMedia("(prefers-color-scheme: dark)").matches }; }
}
function visit(state: Session, screen: Screen): Session {
  const id = ids.find(id => id === screen);
  if (!id) return state;
  if (training(id)) return { ...state, recent: [id, ...state.recent.filter(item => item !== id)] };
  return { ...state, route: id };
}

export function Prototype({ lessons }: { lessons: Lessons }) {
  const [screen, setScreen] = useState<Screen>("inicio");
  const [state, setState] = useState<Session>();
  const [volatile, setVolatile] = useState(false);
  const [origin, setOrigin] = useState<"explorar" | "rutas">("rutas");
  const lastCard = useRef<Id | null>(null);
  useEffect(() => {
    function navigate() {
      // El enlace global «Saltar al contenido» no es una pantalla de la muestra.
      if (location.hash === "#main-content" && document.querySelector(`.${s.root}`)) return;
      const page = currentPage();
      if (page === "explorar" || page === "rutas" || page === "inicio") setOrigin(page === "explorar" ? page : "rutas");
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
    const lesson = ids.find(id => screen === id);
    if (lesson) lastCard.current = lesson;
    const card = document.getElementById(`card-${lastCard.current}`);
    window.scrollTo(0, 0);
    (card ?? document.getElementById("main-content"))?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: "nearest" });
  }, [ready, screen]);
  if (!state) return <main id="main-content">Preparando el prototipo…</main>;
  const update = (change: Partial<Session>) => setState(previous => previous && ({ ...previous, ...change }));
  const id = ids.find(id => id === screen);
  const step = state.route && !state.work[state.route]?.solved ? state.route : pending(state, state.route);
  const current = state.recent[0];
  const completed = steps.filter(id => state.work[id]?.solved).length;
  const home = screen === "inicio";
  const routes = screen === "rutas" || screen === "explorar";
  const activity = screen === "progreso" || screen === "favoritos" || screen === "historial";
  const resume = () => go(current ?? draw(state).next ?? "T77");
  const book = <nav className={s.book} aria-label="Mi cuaderno">
    <a href="#progreso" aria-current={screen === "progreso" ? "page" : undefined}><BookOpen />Progreso <small>{completed}/{steps.length}</small></a>
    <a href="#historial" aria-current={screen === "historial" ? "page" : undefined}><History />Historial <small>{state.recent.length}</small></a>
    <a href="#favoritos" aria-current={screen === "favoritos" ? "page" : undefined}><Star />Favoritos <small>{state.recent.filter(id => state.work[id]?.favorite).length}</small></a>
  </nav>;
  const card = (id: Id) => {
    const work = state.work[id] ?? blank;
    const started = work.code !== undefined || work.attempts > 0;
    let status = started ? "En curso" : "Pendiente";
    if (id === step) status = started ? "Continuar aquí" : "Siguiente";
    if (training(id)) status = id === current ? "Actual" : "Saltado";
    if (work.solved) status = "Resuelto";
    return <a key={id} href={`#${id}`} id={`card-${id}`} className={s.card}>
      <span className={s.line}><span className={s.eyebrow}>{id} · {tags(id).level}</span>{work.favorite && <Star fill="currentColor" aria-label="Favorito" />}</span>
      <h3>{lessons[id].title}</h3><p>{skills[id]} · {lessons[id].minutes} min</p>
      <span className={s.line}><b>{work.solved && <Check />} {status}</b><ChevronRight /></span>
    </a>;
  };
  const query = state.search.trim().toLocaleLowerCase("es");
  const results = steps.filter(id => (!state.level || tags(id).level === state.level) &&
    [id, lessons[id].title, skills[id], tags(id).topic].join(" ").toLocaleLowerCase("es").includes(query));
  const history = state.recent.filter(id => screen !== "favoritos" || state.work[id]?.favorite);
  return <div className={s.root} data-night={state.dark} data-workshop={!!id}>
    <header className={s.header}>
      <a href="#inicio" aria-label="Itera, inicio" className={s.brand}><CodeXml /><span>itera<strong>.</strong></span></a>
      <nav aria-label="Principal">
        <a href="#inicio" aria-current={home ? "page" : undefined}><House />Inicio</a>
        <a href="#rutas" aria-current={routes || (id && !training(id)) ? "page" : undefined}><Map />Rutas</a>
        <button onClick={resume} aria-current={id && training(id) ? "page" : undefined}><InfinityIcon />Modo infinito</button>
      </nav>
      <div className={s.tools}>
        <span className={s.badge}>Prototipo</span>
        <button aria-label={state.dark ? "Usar tema claro" : "Usar tema oscuro"} onClick={() => update({ dark: !state.dark })}>{state.dark ? <Sun /> : <Moon />}</button>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} className={id ? s.desk : s.page}>
      {volatile && <p role="alert">El navegador no permite guardar la muestra. Al recargar se perderán los cambios.</p>}
      {home && <>
        <p className={s.eyebrow}><Compass /> Cuaderno de Python</p>
        <h1>¿Qué quieres hacer hoy?</h1>
        <div className={s.covers}>
          <section className={s.cover}>
            <div className={s.art}><Landscape /></div>
            <div className={s.coverText}>
              <div className={s.line}><h2>Rutas</h2><span className={s.badge}>{completed} de {steps.length} · muestra</span></div>
              <p>{step ? `${state.work[step]?.code !== undefined ? "Tu borrador" : modules.find(unit => unit.steps.includes(step))?.name} · ${skills[step]}` : "Completaste los dos módulos de la muestra."}</p>
              <div className={s.actions}>
                <a className={s.primary} href={step ? `#${step}` : "#rutas"}>{!step ? "Revisar rutas" : state.route ? "Continuar" : "Empezar desde cero"} <ArrowRight /></a>
                <a className={s.link} href="#explorar"><Search /> Explorar</a>
              </div>
            </div>
          </section>
          <section className={s.cover}>
            <div className={s.art}><Landscape night /></div>
            <div className={s.coverText}>
              <h2>Modo infinito</h2>
              <p>{current ? `${state.work[current]?.solved ? "Resuelto" : "En curso"} · ${lessons[current].title}` : "Practica a tu aire, sin seguir una ruta."}</p>
              <div className={s.actions}>
                <button className={s.secondary} onClick={resume}>{!current ? "Probar un reto" : state.work[current]?.solved ? "Revisar reto" : "Retomar reto"} <ArrowRight /></button>
                {current && <Draw state={state} update={update} go={go} compact />}
              </div>
            </div>
          </section>
        </div>
        {book}
      </>}
      {routes && <>
        <p className={s.eyebrow}>Python · Muestra de Rutas</p>
        <div className={s.line}><h1>{screen === "explorar" ? "Explorar ejercicios" : "Tu recorrido"}</h1>
          <a className={s.secondary} href={screen === "explorar" ? "#rutas" : "#explorar"}>{screen === "explorar" ? <><Map /> Ver recorrido</> : <><Search /> Explorar ejercicios</>}</a>
        </div>
        {screen === "rutas" ? modules.map((unit, index) => <section className={s.module} key={unit.name}>
          <div className={s.strip}><Landscape night={!!index} /></div>
          <div><p className={s.eyebrow}>{unit.steps[0].slice(0, 3)} · {unit.topic}</p><h2>{unit.name}</h2>
            <p>{unit.steps.filter(id => state.work[id]?.solved).length} de {unit.steps.length} superados</p></div>
          {unit.steps.map(card)}
        </section>) : <>
          <div className={s.filters}>
            <label>Buscar por nombre o habilidad<input type="search" placeholder="Por ejemplo, puerta" value={state.search} onChange={event => update({ search: event.target.value })} /></label>
            <label>Nivel<select value={state.level} onChange={event => update({ level: event.target.value })}><option value="">Todos</option><option>Iniciación</option><option>Principiante</option></select></label>
            <button className={s.link} onClick={() => update({ level: "", search: "" })}>Limpiar filtros</button>
          </div>
          <p role="status">{results.length ? `${results.length} de ${steps.length} ejercicios` : "No hay coincidencias en esta muestra."}</p>
          <div className={s.cards}>{results.map(card)}</div>
        </>}
      </>}
      {activity && <>
        <p className={s.eyebrow}>Cuaderno de Python</p><h1>{screen === "progreso" ? "Mi progreso" : screen === "historial" ? "Historial" : "Favoritos"}</h1>
        {book}
        {screen === "progreso" && <div className={s.progress}>
          <div className={s.strip}><Landscape /></div>
          <div><h2>Rutas · {completed}/{steps.length}</h2><p>{step ? `Siguiente: ${skills[step]}` : "Muestra completa"}</p></div>
          <a href={step ? `#${step}` : "#rutas"} className={s.secondary}>Volver a Rutas <ArrowRight /></a>
        </div>}
        <h2>Modo infinito</h2>
        {screen === "progreso" && history.map(id => {
          const work = state.work[id] ?? blank;
          return <p className={s.stat} key={id}><b>{skills[id]}</b> · {work.attempts} intentos · {work.errors} fallos · {work.solved ? work.solvedWithHelp ? "Resuelto con solución consultada" : "Resuelto sin consultar la solución" : "Sin resolver"}</p>;
        })}
        {history.length ? <div className={s.cards}>{history.map(card)}</div> : <p>{screen === "favoritos" ? "Marca la estrella en un reto para encontrarlo aquí." : "Aún no has probado ningún reto."}</p>}
        <button className={s.link} onClick={resume}>{current ? "Retomar reto" : "Probar un reto"} <ArrowRight /></button>
      </>}
      {id && <Workshop key={id} lesson={lessons[id]} state={state} update={update} go={go} back={origin} />}
      {!id && <footer>Prototipo local · Sorteo, evaluación y progreso simulados. {volatile ? "Sin guardado." : "Solo se guarda en esta pestaña."}</footer>}
    </main>
  </div>;
}
