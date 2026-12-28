"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";

export function TrailNavigation({ children, index = false, from }: { children: ReactNode; index?: boolean; from?: string }) {
  useEffect(() => {
    // Atrás recupera el origen de esta entrada del historial. «Mi ruta» lleva
    // su propio fragmento, incluso si se llegó al taller desde otro ejercicio.
    const id = history.state?.trailStep ?? (from ? "paso-" + from : location.hash.slice(1));
    if (typeof id !== "string" || !id.startsWith("paso-")) return;
    const step = document.getElementById(id);
    if (!step) return;
    const group = step.closest("details");
    if (group) group.open = true;
    step.focus({ preventScroll: true });
    step.scrollIntoView({ block: "nearest" });
  }, [from]);

  function navigate(event: MouseEvent) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !(event.target instanceof Element)) return;
    const link = event.target.closest("a");
    if (!link) return;
    if (link.id.startsWith("paso-")) {
      history.replaceState({ ...history.state, trailStep: link.id }, "");
    } else if (link.hash.startsWith("#modulo-")) {
      const index = link.closest("details");
      if (index) index.open = false;
      const toggle = document.getElementById(link.hash.slice(1))?.closest("button");
      if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
      // El salto nativo al título ocurre al terminar el clic. Después, Tab
      // debe alcanzar el primer ejercicio de la etapa que se acaba de elegir.
      requestAnimationFrame(() => toggle?.focus({ preventScroll: true }));
    }
  }

  return <div className={index ? "trail-page atlas-page" : "trail-page"} onClickCapture={navigate}>{children}</div>;
}
