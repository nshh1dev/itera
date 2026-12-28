import { writeFile } from "node:fs/promises";
import { cpus, totalmem } from "node:os";
import { assertTestTarget } from "../../scripts/browser-suites.mjs";

export function measurement() {
  assertTestTarget(process.env, "baseline");
  const label = process.env.ITERA_PERF_LABEL;
  if (!label || !/^[\w-]{1,64}$/.test(label)) throw new Error("Indica ITERA_PERF_LABEL para identificar la serie.");
  const count = Number(process.env.ITERA_PERF_RUNS ?? 20);
  if (!Number.isInteger(count) || count < 1 || count > 100) throw new Error("Serie inválida.");
  return { label, count };
}

export function distribution(values: number[]) {
  if (!values.length || values.some(n => !Number.isFinite(n) || n < 0)) throw new Error("Muestra incompleta o inválida.");
  const sorted = [...values].sort((a, b) => a - b);
  const middle = (sorted.length - 1) / 2;
  return {
    median: (sorted[Math.floor(middle)] + sorted[Math.ceil(middle)]) / 2,
    p95: sorted[Math.ceil(sorted.length * .95) - 1],
  };
}

export async function report<T extends Record<string, unknown>>(
  series: string, environment: object, rounds: Record<string, T>[], metrics: (keyof T & string)[],
) {
  const { label, count } = measurement();
  if (rounds.length !== count + 1) throw new Error("Faltan rondas o calentamiento.");
  const [warmup, ...samples] = rounds;
  const summary = Object.fromEntries(Object.keys(warmup).map(name => [name,
    Object.fromEntries(metrics.map(metric => [metric, distribution(samples.map(row => row[name][metric] as number))])),
  ]));
  const cpu = cpus();
  const metadata = {
    label, series, count, production: process.env.ITERA_E2E_PRODUCTION === "1",
    node: process.version, cpu: cpu[0].model, threads: cpu.length, memory: totalmem(), ...environment,
  };
  await writeFile(`.local/performance/${label}-${series}.json`, JSON.stringify({ metadata, summary, warmup, samples }));
  console.table(Object.entries(summary).map(([scenario, stats]) => ({
    scenario, ...Object.fromEntries(Object.entries(stats).map(([metric, { median, p95 }]) =>
      [metric, `${Math.round(median)} / ${Math.round(p95)}`])),
  })));
}
