const size = 10;

// Al intercalar Rutas, una práctica puede retroceder como máximo tantas
// posiciones como ejercicios visitados. No hace falta cargar todo el banco.
export function historyWindow(routes: number, practices: number, requested: number) {
  const pages = Math.max(1, Math.ceil((routes + practices) / size));
  const page = Math.max(1, Math.min(pages, requested));
  const start = (page - 1) * size;
  const offset = Math.max(0, start - routes);
  const skip = start - offset;
  return { page, pages, offset, limit: skip + size, skip, size };
}

type Entry = { mode: "training" | "route"; date: string };

export function timelinePage<T extends Entry>(items: T[], window: ReturnType<typeof historyWindow>) {
  // Empates: Rutas primero, después mantener el orden estable de cada origen.
  return items.toSorted((a, b) => b.date.localeCompare(a.date) || a.mode.localeCompare(b.mode))
    .slice(window.skip, window.skip + window.size);
}
