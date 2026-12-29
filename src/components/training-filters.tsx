import { modes, topics, type Filters } from "@/lib/training";
import { levelNames, levels } from "@/lib/types";

export function TrainingFilters({ filters, draw }: { filters: Filters; draw: (filters: Filters) => void }) {
  return <div className="grid gap-3 sm:grid-cols-3">
    <label className="min-w-0 text-sm font-bold">Nivel
      <select className="field mt-1 font-normal" value={filters.level}
        onChange={e => draw({ ...filters, level: e.target.value as Filters["level"] })}>
        <option value="">Todos los niveles</option>
        {levels.map(level => <option key={level} value={level}>{levelNames[level]}</option>)}
      </select>
    </label>
    <label className="min-w-0 text-sm font-bold">Tema
      <select className="field mt-1 font-normal" value={filters.family}
        onChange={e => draw({ ...filters, family: e.target.value })}>
        <option value="">Todos los temas</option>
        {Object.entries(topics).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>
    <label className="min-w-0 text-sm font-bold">Modalidad
      <select className="field mt-1 font-normal" value={filters.mode}
        onChange={e => draw({ ...filters, mode: e.target.value as Filters["mode"] })}>
        <option value="">Todas</option>
        {modes.map(mode => <option key={mode}>{mode}</option>)}
      </select>
    </label>
  </div>;
}
