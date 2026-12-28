"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { createExecutionTracker } from "@/lib/execution-tracker";
import type { ExecutionResult } from "@/lib/types";

// Se monta solo en los editores ya hidratados, aislados por cuenta y contexto.
export function useExecution(options: { key: string; variantId: string; userId?: string; diagnosticItemId?: string; initialResult?: ExecutionResult | null }) {
  const router = useRouter();
  const [tracker] = useState(() => createExecutionTracker({ ...options, storage: () => localStorage, fetch: (...args) => fetch(...args) }));
  const execution = useExecutionEvents(tracker);
  const active = execution.busy;

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function tick() {
      await tracker.step();
      if (!stopped) timer = setTimeout(tick, tracker.getDelay());
    }
    timer = setTimeout(tick, 0);
    return () => { stopped = true; clearTimeout(timer); };
  }, [tracker, active]);

  useEffect(() => { if (execution.completed) router.refresh(); }, [execution.completed, router]);
  return execution;
}

// El taller local solo escucha eventos. El sondeo y la recarga pertenecen al adaptador HTTP.
type Tracker = Pick<ReturnType<typeof createExecutionTracker>, "subscribe" | "getSnapshot" | "start">;
export function useExecutionEvents(tracker: Tracker) {
  const state = useSyncExternalStore(tracker.subscribe, tracker.getSnapshot, tracker.getSnapshot);

  const request = state.pending ? state.pending.request : state.completedRequest;
  return { ...state, request, busy: !!state.pending, start: tracker.start };
}
