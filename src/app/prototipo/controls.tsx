import { useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Shuffle, SlidersHorizontal, X } from "lucide-react";
import { all, draw, tags, type Challenge, type Filters, type Session } from "./model";
import s from "./prototype.module.css";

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
export function Draw({ state, update, go, compact = false }: {
  state: Session; update: (change: Partial<Session>) => void; go: (id: Challenge) => void; compact?: boolean;
}) {
  const [filters, setFilters] = useState<Filters>();
  const current = state.recent[0];
  const selected = filters ?? state.filters;
  const { next, repeat, count } = draw(state, selected);
  const active = Object.values(state.filters).filter(Boolean).length;
  const easy = current && tags(current).level === "Iniciación";
  function apply() {
    if (!next) return;
    update({ filters: selected });
    setFilters(undefined);
    go(next);
  }
  return <>
    <button className={compact ? s.link : s.secondary} onClick={() => repeat || !next ? setFilters(selected) : apply()}><Shuffle /> Otro reto</button>
    {!compact && <>
      <button className={s.link} onClick={() => setFilters({ ...state.filters, level: easy ? "Avanzado" : "Iniciación" })}>
        {easy ? <><ArrowUp /> Más difícil</> : <><ArrowDown /> Más fácil</>}
      </button>
      <button className={s.link} onClick={() => setFilters(state.filters)}><SlidersHorizontal /> Filtros{active > 0 && ` (${active})`}</button>
    </>}
    {filters && <Dialog title="Ajustar el sorteo" close={() => setFilters(undefined)}>
      <p>El reto actual y tu código seguirán en el historial. Saltar no cuenta como fallo.</p>
      <div className={s.filters}>
        {choices.map(([key, label, ...options]) => <label key={key}>{label}
          <select value={filters[key]} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
            <option value="">Sin límite</option>{options.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>)}
      </div>
      <p role="status">{!next ? "No hay retos en esta combinación. Prueba a ampliar los filtros."
        : `${count === 1 ? "Solo hay un reto" : count === 2 ? "Un reto y su variante" : "Dos retos y una variante"} en la muestra. ${repeat ? "No quedan retos nuevos. Puedes repasar sin perder el trabajo anterior." : "Los filtros se conservarán al continuar."}`}</p>
      <div className={s.actions}>
        {next && <button className={s.primary} onClick={apply}>{next === current ? "Seguir con este reto" : repeat ? "Repasar reto" : "Aplicar y cambiar"} <ArrowRight /></button>}
        <button className={s.link} onClick={() => setFilters(all)}>Quitar filtros</button>
      </div>
    </Dialog>}
  </>;
}
