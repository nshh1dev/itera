import { GripHorizontal, GripVertical } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { LayoutGroup } from "motion/react";
import { Selection } from "@/components/arc/selection";
import { usePanelSize } from "./use-panel-size";

const settingsKey = "itera:workspace";
const width = { min: 28, max: 55, initial: 35 };
const height = { min: 140, max: 400, initial: 180 };

function readLayout() {
  const defaults = { simple: false, autocomplete: true, fontSize: 16, width: width.initial, resultsHeight: height.initial };
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "null") as Record<string, unknown> | null;
    const number = (value: unknown, { min, max, initial }: typeof width) =>
      typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : initial;
    return {
      simple: saved?.simple === true, autocomplete: saved?.autocomplete !== false,
      fontSize: number(saved?.fontSize, { min: 12, max: 22, initial: defaults.fontSize }),
      width: number(saved?.width, width), resultsHeight: number(saved?.resultsHeight, height),
    };
  } catch { return defaults; }
}

export function useWorkspaceLayout() {
  const [layout] = useState(readLayout);
  const [simple, setSimple] = useState(layout.simple);
  const [autocomplete, setAutocomplete] = useState(layout.autocomplete);
  const [fontSize, setFontSize] = useState(layout.fontSize);
  const statementSize = usePanelSize(layout.width, width.min, width.max);
  const resultSize = usePanelSize(layout.resultsHeight, height.min, height.max);
  const savedWidth = statementSize.committed;
  const savedHeight = resultSize.committed;
  const [wideCode, setWideCode] = useState(false);
  const [resultsCollapsed, setResultsCollapsed] = useState(false);
  const toggleResults = useCallback(() => setResultsCollapsed(value => !value), []);

  useEffect(() => {
    try {
      localStorage.setItem(settingsKey, JSON.stringify({ simple, autocomplete, fontSize, width: savedWidth, resultsHeight: savedHeight }));
    } catch { /* El editor sigue disponible sin guardar preferencias. */ }
  }, [simple, autocomplete, fontSize, savedWidth, savedHeight]);

  return {
    simple, setSimple, autocomplete, setAutocomplete, fontSize, setFontSize,
    statementSize, resultSize, wideCode, setWideCode, resultsCollapsed, setResultsCollapsed, toggleResults,
  };
}

export function PanelSeparator({ panel, size }: { panel: "statement" | "results"; size: ReturnType<typeof usePanelSize> }) {
  const vertical = panel === "statement";
  const { min, max } = vertical ? width : height;
  const Grip = vertical ? GripVertical : GripHorizontal;
  return <div role="separator" tabIndex={0} aria-controls={`workspace-${panel}`}
    aria-label={vertical ? "Ajustar ancho de los paneles" : "Ajustar altura de resultados"}
    aria-orientation={vertical ? "vertical" : "horizontal"}
    aria-valuenow={size.value} aria-valuemin={min} aria-valuemax={max}
    aria-valuetext={vertical ? `${Math.round(size.value)} % del ancho` : `${Math.round(size.value)} píxeles`}
    className={`panel-resizer hidden shrink-0 items-center justify-center min-[1200px]:flex ${vertical ? "cursor-col-resize" : "h-3 cursor-row-resize"}`}
    onKeyDown={event => {
      switch (event.key) {
        case "Home": size.step(min - size.value); break;
        case "End": size.step(max - size.value); break;
        case vertical ? "ArrowRight" : "ArrowUp": size.step(vertical ? 1 : 20); break;
        case vertical ? "ArrowLeft" : "ArrowDown": size.step(vertical ? -1 : -20); break;
        default: return;
      }
      event.preventDefault();
    }}
    onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
    onPointerMove={event => {
      const grip = event.currentTarget;
      if (!grip.hasPointerCapture(event.pointerId)) return;
      const rect = grip.parentElement!.getBoundingClientRect();
      size.move(vertical ? (event.clientX - rect.left - grip.offsetWidth / 2) / rect.width * 100
        : rect.bottom - event.clientY - grip.offsetHeight / 2);
    }}
    onLostPointerCapture={size.finish} onPointerCancel={size.finish}>
    <Grip className="size-4 shrink-0 text-tonal-foreground" aria-hidden="true" />
  </div>;
}

const tabs = [
  { id: "statement", name: "Enunciado" },
  { id: "code", name: "Código" },
  { id: "results", name: "Resultados" },
] as const;
type Tab = typeof tabs[number]["id"];

export function WorkspaceTabs({ active, navigate }: { active: Tab; navigate: (tab: Tab) => void }) {
  return <LayoutGroup id="workspace-sections">
    <div className="workspace-mobile-tabs" role="group" aria-label="Secciones del ejercicio">
      {tabs.map(tab => <button className="relative isolate" key={tab.id} onClick={() => navigate(tab.id)}
        aria-pressed={active === tab.id} aria-controls={`workspace-${tab.id}`}>
        {active === tab.id && <Selection id="workspace-selection" className="bg-control shadow-control" />}
        {tab.name}
      </button>)}
    </div>
  </LayoutGroup>;
}

export function useWorkspaceNavigation() {
  const [navigation, setNavigation] = useState<{ tab: Tab } | null>(null);
  const resultsPanel = useRef<HTMLDivElement>(null);
  const codePanel = useRef<HTMLDivElement>(null);
  const editor = useRef<{ focus(): void } | null>(null);
  const connectEditor = useCallback((target: { focus(): void } | null) => {
    editor.current = target;
    // Si Monaco terminó de cargar, completar solo un salto que siga pendiente.
    if (target && document.activeElement === codePanel.current) target.focus();
  }, []);

  // El foco cambia al pedir la ejecución, nunca al llegar la respuesta.
  useLayoutEffect(() => {
    if (!navigation) return;
    const mobile = window.matchMedia("(width < 1200px)").matches;
    if (mobile) window.scrollTo({ top: 0, behavior: "instant" });
    if (navigation.tab === "code") {
      (editor.current ?? codePanel.current)?.focus();
    } else if (navigation.tab === "results" && (mobile || !codePanel.current?.contains(document.activeElement))) {
      resultsPanel.current?.focus({ preventScroll: true });
    }
  }, [navigation]);

  const navigate = useCallback((tab: Tab) => setNavigation({ tab }), []);
  const returnToCode = useCallback(() => navigate("code"), [navigate]);
  function handleReturn(event: React.KeyboardEvent) {
    // Los diálogos usan portales: Escape les pertenece hasta que se cierren.
    if (event.key !== "Escape" || event.repeat || event.defaultPrevented || event.nativeEvent.isComposing || !event.currentTarget.contains(event.target as Node)) return;
    event.preventDefault();
    returnToCode();
  }

  return { mobileTab: navigation?.tab ?? "statement", navigate, codePanel, resultsPanel, connectEditor, returnToCode, handleReturn };
}
