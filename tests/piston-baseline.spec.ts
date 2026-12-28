import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { PrismaClient } from "../src/generated/prisma/client";
import { trainingBank } from "../content/python/training/python-training-expansion";
import { postAuth } from "./e2e/auth-request";
import { measurement, report } from "./support/measurement";
import { executionTimes, type Call } from "./support/execution-times";
import { realPiston } from "../scripts/browser-suites.mjs";

const clock = () => Number(process.hrtime.bigint()) / 1e6;
const events = ".local/piston-times.jsonl";
const intervalMs = 50;
const edition = "logica-python-v1";

async function scenarios(db: PrismaClient, userId: string) {
  const route = async (slug: string) => {
    const variant = await db.exerciseVariant.findFirstOrThrow({
      where: { language: "python", version: { published: true, exercise: { slug, published: true } } },
      orderBy: { version: { number: "desc" } },
      select: { id: true, solution: true, version: { select: { number: true, runtimeMode: true } } },
    });
    return { name: `${slug}-v${variant.version.number}-${variant.version.runtimeMode}`,
      data: { variantId: variant.id, code: variant.solution } };
  };
  const item = trainingBank.find(entry => entry.id === "T01")!;
  const { id } = await db.trainingSession.create({ data: {
    userId, edition, current: true, challengeId: item.id, version: item.version, code: item.starter,
  } });
  return [await route("python-logica-a01-1"), await route("python-logica-b01-1"),
    { name: `${item.id}-v${item.version}-${item.runtimeMode}`, data: { variantId: `training-${id}`, code: item.solution } }];
}

async function submit(request: APIRequestContext, data: { variantId: string; code: string }, replay: boolean) {
  // Una única petición de evaluación en curso. El idempotencyKey cambia en cada ronda.
  await writeFile(events, "");
  const options = { headers: { origin: "http://127.0.0.1:3000" },
    data: { ...data, mode: "submit", idempotencyKey: randomUUID() } };
  const start = clock();
  const response = await request.post("/api/executions", options);
  const accepted = clock();
  expect(response.status(), "Admisión de la evaluación en serie").toBe(202);
  const { id } = await response.json();
  await response.dispose();
  while (clock() - start < 60_000) {
    await delay(intervalMs);
    const result = await request.get(`/api/executions/${id}`);
    expect(result.status()).toBe(200);
    const { status, totalCount } = await result.json();
    const end = clock();
    await result.dispose();
    if (status === "RUNNING") continue;
    expect(status).toBe("PASSED");
    const calls = (await readFile(events, "utf8")).trim().split("\n").filter(Boolean).map(line => JSON.parse(line) as Call);
    expect(calls.filter(call => call.kind === "execute")).toHaveLength(totalCount);
    if (replay) {
      // Fuera del cronómetro, simular que se perdió la respuesta al primer envío.
      const retry = await request.post("/api/executions", options);
      expect(retry.status()).toBe(202);
      expect((await retry.json()).id).toBe(id);
      await retry.dispose();
    }
    return executionTimes(calls, start, accepted, end);
  }
  throw new Error("No llegó el veredicto de la referencia.");
}

test("Piston real: del envío al veredicto sin interfaz", { tag: "@piston-serie" }, async ({ request }) => {
  const { count } = measurement();
  expect(process.env.ITERA_E2E_LEGACY).toBe("0");
  expect(process.env.ITERA_E2E_PRODUCTION).toBe("1");
  test.setTimeout(120_000 + count * 60_000);
  const runtimes: { language: string; version: string }[] = await (await fetch(`${realPiston}/api/v2/runtimes`)).json();
  const python = runtimes.filter(r => r.language === "python").map(r => r.version);
  expect(python).toEqual(["3.12.0"]);
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const email = `serie-${randomUUID()}@example.test`;
  try {
    const signup = await postAuth(request, "/api/auth/sign-up/email", { email, name: "Serie", password: randomUUID() });
    expect(signup.ok()).toBeTruthy();
    const { id } = await db.user.findUniqueOrThrow({ where: { email } });
    const tasks = await scenarios(db, id);
    const rounds = [];
    for (let i = 0; i <= count; i++) {
      const row: Record<string, ReturnType<typeof executionTimes>> = {};
      for (const task of tasks) row[task.name] = await submit(request, task.data, i === 0);
      rounds.push(row);
    }
    expect(await db.submission.count({ where: { userId: id, status: "PASSED" } })).toBe(2 * (count + 1));
    expect(await db.trainingAttempt.count({ where: { session: { userId: id }, status: "PASSED" } })).toBe(count + 1);
    await report("piston", { edition, python, concurrency: 1, intervalMs, mode: "submit" }, rounds,
      ["postMs", "firstExecuteMs", "lookupMs", "executeMs", "verdictMs"]);
  } finally {
    try { await db.user.deleteMany({ where: { email } }); }
    finally { await db.$disconnect(); }
  }
});
