import { ArrowRight, Check, ChevronRight, Clock3, Infinity as InfinityIcon, Map, Star } from "lucide-react";
import { Favorite } from "./controls";
import { Skyline } from "./landscape";
import { bank, ids, modules, proposed, skills, steps, tags, training, visits, type Id, type Lessons, type Session, type Step } from "./model";
import s from "./prototype.module.css";

type View = { state: Session; lessons: Lessons };
type ProgressProps = View & { step?: Step; completed: number };
type Update = (change: Partial<Session>) => void;

function attempts(count: number) {
  return count === 1 ? "1 intento" : `${count} intentos`;
}

function Practice({ state, items }: { state: Session; items: readonly Id[] }) {
  const tried = items.filter(id => state.work[id]?.attempts);
  if (!tried.length) return null;
  return <details className={s.practice}>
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
  return <div className={s.progress}>
    <section aria-labelledby="progress-routes">
      <h2 id="progress-routes"><Map /> Rutas</h2>
      <p className={s.metric}><strong>{completed} de {steps.length}</strong> ejercicios superados</p>
      <div className={s.meter}><progress aria-label="Avance en Rutas" value={completed} max={steps.length} /><b>{percent} %</b></div>
      <dl>{modules.map((unit, index) => <div key={unit.name}>
        <dt>Etapa {index + 1} · {unit.name}</dt><dd>{unit.steps.filter(id => state.work[id]?.solved).length} de {unit.steps.length}</dd>
      </div>)}</dl>
      <a className={s.resume} href={step ? `#${step}` : "#rutas"}>
        <span><small>{step ? "Siguiente ejercicio" : "¡Recorrido completo!"}</small>{step ? lessons[step].title : "Repasar la ruta"}</span><ArrowRight />
      </a>
      <Practice items={steps} state={state} />
    </section>
    <section aria-labelledby="progress-infinite">
      <h2 id="progress-infinite"><InfinityIcon /> Modo infinito</h2>
      <p className={s.metric}><strong>{solved}</strong> {solved === 1 ? "reto resuelto" : "retos resueltos"}</p>
      <p className={s.caption}>Practicar aquí no cambia tu avance en Rutas.</p>
      {state.recent.length ? <dl>
        <div><dt>En curso</dt><dd>{Number(resume)}</dd></div>
        <div><dt>Saltados</dt><dd>{skipped}</dd></div>
      </dl> : <p className={s.invitation}>Elige un reto para practicar a tu ritmo.</p>}
      <a className={s.resume} href={resume ? `#${current}` : "#infinito"}>
        <span><small>{resume ? "Retomar reto" : state.work[current]?.solved ? "Repasar o cambiar de reto" : "Ver propuesta"}</small>{lessons[current].title}</span><ArrowRight />
      </a>
      <Practice items={bank} state={state} />
    </section>
  </div>;
}

const date = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" });
const hour = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function History({ state, lessons }: View) {
  const entries = visits(state);
  if (!entries.length) return <div className={s.empty}>
    <Clock3 /><h2>Aún no hay actividad</h2><p>Aquí verás los ejercicios que abras en Rutas y Modo infinito.</p>
  </div>;
  return <ol className={s.timeline} aria-label="Ejercicios por última visita">
    {entries.map(id => {
      const work = state.work[id];
      const time = work?.openedAt;
      const infinite = training(id);
      const skipped = infinite && id !== proposed(state);
      const status = work?.solved ? "Resuelto" : skipped ? "Saltado" : "En curso";
      const detail = work?.attempts ? attempts(work.attempts) : work?.code !== undefined ? "Borrador guardado" : "Sin intentos";
      return <li key={id}>
        <a id={`lesson-${id}`} href={`#${id}`}>
          {time ? <time dateTime={new Date(time).toISOString()}>{date.format(time)}<small>{hour.format(time)}</small></time> : <small>Sin fecha</small>}
          <span className={s.marker}>{infinite ? <InfinityIcon /> : <Map />}</span>
          <span className={s.name}>{lessons[id].title}<small>{infinite ? "Modo infinito" : "Rutas"} · {detail}</small></span>
          <span className={s.status}>{work?.solved && <Check />}{status}</span>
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
  return <div className={s.notebook}>
    <div className={s.heading}>
      <div>
        <h1>{titles[screen]}</h1>
        {screen === "historial" && <p>Última visita a cada ejercicio, empezando por la más reciente.</p>}
      </div>
      <Skyline scene={screen} />
    </div>
    {screen === "progreso" && <Progress {...view} />}
    {screen === "historial" && <History {...view} />}
    {screen === "favoritos" && <Favorites {...view} />}
  </div>;
}
