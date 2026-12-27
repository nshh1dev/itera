import { useContext, useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import { RotateCcw, Shuffle, Star, X } from "lucide-react";
import { all, blank, choose, draw, proposals, proposed, tags, type Challenge, type Filters, type Id, type Lessons, type Session } from "./model";
import { Sound } from "./sound";
import s from "./prototype.module.css";

export function Favorite({ id, state, update, title, onRemove }: {
  id: Id; state: Session; update: (change: Partial<Session>) => void; title?: string; onRemove?: () => void;
}) {
  const play = useContext(Sound);
  const work = state.work[id] ?? blank;
  const label = work.favorite ? "Quitar de favoritos" : "Guardar favorito";
  return <button className={s.icon} title={label} aria-label={title ? `${label}: ${title}` : label}
    aria-pressed={work.favorite} onClick={() => {
      play(work.favorite ? "release" : "save");
      if (work.favorite) onRemove?.();
      update({ work: { ...state.work, [id]: { ...work, favorite: !work.favorite } } });
    }}><Star fill={work.favorite ? "currentColor" : "none"} /></button>;
}

export function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-labelledby={label} onCancel={close} className={s.dialog}>
    <div className={s.line}><h2 id={label}>{title}</h2><button className={s.icon} aria-label="Cerrar" onClick={close}><X /></button></div>
    {children}
  </dialog>;
}

const choices = [
  ["level", "Nivel", "Iniciación", "Avanzado"],
  ["topic", "Tema", "Secuencias", "Redes"],
  ["mode", "Modalidad", "Resolver", "Corregir"],
] as const;

export function Draw({ state, lessons, update, open, compact }: {
  state: Session; lessons: Lessons; update: (change: Partial<Session>) => void;
  open?: (id: Challenge) => void; compact?: boolean;
}) {
  // Los cambios de filtros son provisionales hasta confirmar, incluso con Escape.
  const [filters, setFilters] = useState<Filters>();
  const play = useContext(Sound);
  const previous = proposals(state)[1];
  const { next, repeat } = draw(state, filters);
  const available = next && next !== proposed(state);
  const cancel = () => setFilters(undefined);
  function change(id: Challenge, selection = state.filters) {
    cancel();
    play("shuffle");
    update({ ...choose(state, id), filters: selection });
    open?.(id);
  }
  return <>
    <button className={s.link} onClick={() => setFilters(state.filters)}><Shuffle /> Otro reto</button>
    {!compact && previous && <button className={s.subtle} title={lessons[previous].title} onClick={() => change(previous)}>
      <RotateCcw /> Volver al anterior
    </button>}
    {filters && <Dialog title="¿Cambiar de reto?" close={cancel}>
      <p>Tu código y tus intentos se conservan. Cambiar de reto no cuenta como fallo.</p>
      <div aria-live="polite">
        {next && available ? <>
          <p className={s.eyebrow}>{repeat ? "Repaso" : "Siguiente reto"} · {tags(next).level}</p>
          <h3>{lessons[next].title}</h3>
        </> : <p>{next ? "Solo hay un reto con estos filtros y ya lo tienes abierto." : "No hay retos con estos filtros."} Amplía la selección para cambiar.</p>}
      </div>
      <details open={Object.values(state.filters).some(Boolean)}>
        <summary>Filtros</summary>
        <div className={s.filters}>
          {choices.map(([key, label, ...options]) => <label key={key}>{label}
            <select value={filters[key]} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
              <option value="">Sin límite</option>{options.map(option => <option key={option}>{option}</option>)}
            </select>
          </label>)}
        </div>
        <button className={s.link} onClick={() => setFilters(all)}>Quitar filtros</button>
      </details>
      <div className={s.actions}>
        {available && <button className={s.primary} onClick={() => change(next, filters)}>Sí, cambiar de reto</button>}
        <button className={s.subtle} onClick={cancel}>Cancelar</button>
      </div>
    </Dialog>}
  </>;
}
