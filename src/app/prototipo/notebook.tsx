import { ArrowRight, Check, ChevronRight, Clock3, Infinity as InfinityIcon, Map, SkipForward, Star } from "lucide-react";
import { Favorite } from "./controls";
import { Skyline } from "./landscape";
import { bank, ids, modules, proposed, skills, steps, tags, training, visits, type Id, type Lessons, type Session, type Step } from "./model";
import s from "./prototype.module.css";
import n from "./notebook.module.css";

type View = { state: Session; lessons: Lessons };
type ProgressProps = View & { step?: Step; completed: number };
type Update = (change: Partial<Session>) => void;

function attempts(count: number) {
  return count === 1 ? "1 intento" : `${count} intentos`;
}

function Practice({ state, items }: { state: Session; items: readonly Id[] }) {
  const tried = items.filter(id => state.work[id]?.attempts);
  if (!tried.length) return null;
  return <details className={n.practice}>
    <summary>Ver práctica por habilidad</summary>
    {tried.map(id => {
      const { attempts: count, errors, solvedWithHelp } = state.work[id]!;
      return <a key={id} href={`#${id}`}>
        <span className={s.name}>{skills[id]}
          <small>{attempts(count)} · {errors === 1 ? "1 fallo" : `${errors} fallos`}
            {solvedWithHelp !== undefined && (solvedWithHelp ? " · Con solución consultada" : " · Sin consultar la solución")}
          </small>
        </span><ChevronRight />
      </a>;
    })}
  </details>;
}

function Progress({ state, lessons, completed, step }: ProgressProps) {
  const percent = Math.round(100 * completed / steps.length);
  const current = proposed(state);
  const solved = state.recent.filter(id => state.work[id]?.solved).length;
  const resume = state.recent.includes(current) && !state.work[current]?.solved;
  const skipped = state.recent.length - solved - Number(resume);
  return <div className={n.progress}>
    <section aria-labelledby="progress-routes">
      <h2 id="progress-routes"><Map /> Rutas</h2>
      <div className={n.metric}>
        <div className={n.dial}>
          <progress className="sr-only" aria-label="Avance en Rutas" value={completed} max={steps.length} />
          <svg aria-hidden="true" width="112" height="112" viewBox="0 0 112 112" fill="none" strokeWidth="9">
            <circle cx="56" cy="56" r="49" stroke="var(--border)" />
            {completed > 0 && <circle cx="56" cy="56" r="49" pathLength="100" stroke="currentColor" strokeLinecap="round"
              transform="rotate(-90 56 56)" strokeDasharray={`${percent} 100`} />}
          </svg>
          <b aria-hidden="true">{percent} %</b>
        </div>
        <p><strong>{completed} de {steps.length}</strong> ejercicios superados</p>
      </div>
      <dl>{modules.map((unit, index) => <div key={unit.name}>
        <dt><span>Etapa {index + 1}</span> {unit.name}</dt><dd>{unit.steps.filter(id => state.work[id]?.solved).length} de {unit.steps.length}</dd>
      </div>)}</dl>
      <a className={n.resume} href={step ? `#${step}` : "#rutas"}>
        <span><small>{step ? "Siguiente ejercicio" : "¡Recorrido completo!"}</small>{step ? lessons[step].title : "Repasar la ruta"}</span><ArrowRight />
      </a>
      <Practice items={steps} state={state} />
    </section>
    <section aria-labelledby="progress-infinite">
      <h2 id="progress-infinite"><InfinityIcon /> Modo infinito</h2>
      <div className={n.metric}>
        <p className={n.score}><strong>{solved}</strong> {solved === 1 ? "reto resuelto" : "retos resueltos"}</p>
        <p>Practicar aquí no cambia tu avance en Rutas.</p>
      </div>
      {state.recent.length ? <dl>
        <div><dt>En curso</dt><dd>{Number(resume)}</dd></div>
        <div><dt>Saltados</dt><dd>{skipped}</dd></div>
      </dl> : <p className={n.invitation}>Elige un reto para practicar a tu ritmo.</p>}
      <a className={n.resume} href={resume ? `#${current}` : "#infinito"}>
        <span><small>{resume ? "Retomar reto" : state.work[current]?.solved ? "Repasar o cambiar de reto" : "Ver propuesta"}</small>{lessons[current].title}</span><ArrowRight />
      </a>
      <Practice items={bank} state={state} />
    </section>
  </div>;
}

const date = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" });
const hour = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function History({ state, lessons, entries }: View & { entries: readonly Id[] }) {
  if (!entries.length) return <div className={n.empty}>
    <Clock3 /><h2>Aún no hay actividad</h2><p>Aquí verás los ejercicios que abras en Rutas y Modo infinito.</p>
    <a className={s.primary} href="#rutas">Explorar Rutas <ArrowRight /></a>
    <a className={s.link} href="#infinito">Ver reto de Modo infinito <ArrowRight /></a>
  </div>;
  return <ol className={n.timeline} aria-label="Ejercicios por última visita">
    {entries.map(id => {
      const work = state.work[id];
      const time = work?.openedAt;
      const infinite = training(id);
      const skipped = !work?.solved && infinite && id !== proposed(state);
      const status = work?.solved ? "Resuelto" : skipped ? "Saltado" : "En curso";
      const detail = work?.attempts ? attempts(work.attempts) : work?.code !== undefined ? "Borrador guardado" : "Sin intentos";
      return <li key={id}>
        <a id={`lesson-${id}`} href={`#${id}`}>
          {time ? <time dateTime={new Date(time).toISOString()}>{date.format(time)}<small>{hour.format(time)}</small></time> : <small>Sin fecha</small>}
          <span className={n.marker}>{infinite ? <InfinityIcon /> : <Map />}</span>
          <span className={n.title}>{lessons[id].title}<small>{infinite ? "Modo infinito" : "Rutas"} · {detail}</small></span>
          <span className={n.status} data-skipped={skipped}>
            {work?.solved ? <Check /> : skipped ? <SkipForward /> : <Clock3 />}{status}
          </span>
          <ChevronRight />
        </a>
      </li>;
    })}
  </ol>;
}

function Favorites({ state, lessons, update }: View & { update: Update }) {
  const saved = ids.filter(id => state.work[id]?.favorite);
  if (!saved.length) return <div className={s.empty}>
    <Star /><h2>Aún no tienes favoritos</h2><p>Marca la estrella en Rutas o Modo infinito para guardar un ejercicio aquí.</p>
  </div>;
  return <div className={s.saved}>
    {[false, true].map(infinite => {
      const items = saved.filter(id => training(id) === infinite);
      if (!items.length) return null;
      return <section key={String(infinite)}>
        <h2>{infinite ? <><InfinityIcon /> Modo infinito</> : <><Map /> Rutas</>}</h2>
        <ul>{items.map(id => {
          const index = saved.indexOf(id);
          const neighbor = saved[index + 1] ?? saved[index - 1];
          return <li key={id}>
            <a id={`lesson-${id}`} href={`#${id}`}>
              <span className={s.name}>{lessons[id].title}<small>{tags(id).topic} · {lessons[id].minutes} min{state.work[id]?.solved && " · Resuelto"}</small></span>
              <ChevronRight />
            </a>
            <Favorite id={id} title={lessons[id].title} state={state} update={update}
              onRemove={() => document.getElementById(neighbor ? `lesson-${neighbor}` : "main-content")?.focus()} />
          </li>;
        })}</ul>
      </section>;
    })}
  </div>;
}

const titles = { progreso: "Mi progreso", historial: "Historial", favoritos: "Favoritos" };
export function Notebook({ screen, ...view }: ProgressProps & { screen: keyof typeof titles; update: Update }) {
  const styles = screen === "favoritos" ? s : n;
  const entries = screen === "historial" ? visits(view.state) : [];
  return <div className={styles.notebook}>
    <div className={styles.heading}>
      <div>
        <h1>{titles[screen]}</h1>
        {entries.length > 0 && <p>Última visita a cada ejercicio</p>}
      </div>
      <Skyline scene={screen} />
    </div>
    {screen === "progreso" && <Progress {...view} />}
    {screen === "historial" && <History {...view} entries={entries} />}
    {screen === "favoritos" && <Favorites {...view} />}
  </div>;
}
