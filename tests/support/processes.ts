import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";

// Las comprobaciones de referencias fijas lanzan muchos procesos cortos e
// independientes. Ejecutarlos con un límite evita saturar la máquina y deja
// que la suite aproveche los núcleos libres sin convertir cada caso en una
// cadena estrictamente secuencial.
export const processConcurrency = Math.max(2, Math.min(6, (availableParallelism?.() ?? 4) - 2));

export type ProcessResult = {
  stdout: string;
  stderr: string;
  status: number | null;
  signal: NodeJS.Signals | null;
  error?: Error;
};

export function runProcess(
  command: string,
  args: readonly string[],
  options: { cwd?: string; input?: string; timeout?: number; maxBuffer?: number } = {},
): Promise<ProcessResult> {
  return new Promise(resolve => {
    const child = spawn(command, [...args], { cwd: options.cwd, timeout: options.timeout, windowsHide: true });
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let size = 0;
    let settled = false;
    let overflow: Error | undefined;
    const finish = (status: number | null, signal: NodeJS.Signals | null) => {
      if (settled) return;
      settled = true;
      resolve({ stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8"), status, signal, ...(overflow ? { error: overflow } : {}) });
    };
    child.stdout.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (options.maxBuffer && size > options.maxBuffer) {
        overflow ??= Object.assign(new Error("La salida del proceso excedió el límite"), { code: "ENOBUFS" });
        child.kill();
        return;
      }
      stdout.push(chunk);
    });
    child.stderr.on("data", (chunk: Buffer) => stderr.push(chunk));
    child.on("error", error => {
      if (settled) return;
      settled = true;
      resolve({ stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8"), status: null, signal: null, error });
    });
    child.on("close", (status, signal) => finish(status, signal));
    child.stdin.end(options.input ?? undefined);
  });
}

export async function mapLimit<T, R>(items: readonly T[], limit: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}
