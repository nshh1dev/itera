import { randomUUID } from "node:crypto";
import type { PrismaClient } from "../../src/generated/prisma/client";
import { assertTestTarget } from "../../scripts/browser-suites.mjs";

// Escalones acumulativos de volumen en la base efímera. Sin clientes
// concurrentes ni ejecución de envíos. Las fichas no pertenecen a Rutas.
export function grow(db: PrismaClient, userId: string, variantId: string) {
  assertTestTarget(process.env, "baseline");
  const prefix = `serie-${randomUUID()}-`;
  const submission = (owner: string) => ({
    userId: owner, variantId, code: "# envío sintético privado", idempotencyKey: randomUUID(),
    status: "FAILED" as const, mode: "submit", createdAt: new Date(Date.now() - 86400000),
  });
  return {
    async accounts() {
      const users = Array.from({ length: 1000 }, (_, i) => ({
        id: prefix + i, name: "Cuenta ficticia", email: `${prefix}${i}@example.test`,
      }));
      await db.user.createMany({ data: users });
      for (let i = 0; i < users.length; i += 100) {
        await db.submission.createMany({ data: users.slice(i, i + 100).flatMap(u => Array.from({ length: 10 }, () => submission(u.id))) });
      }
    },
    async history() {
      const sessions = Array.from({ length: 2000 }, (_, i) => ({
        id: prefix + i, userId, edition: "logica-python-v1", challengeId: "T01", version: 1,
        code: "# sesión sintética privada", createdAt: new Date(Date.now() - 86400000 - i * 1000),
      }));
      await db.submission.createMany({ data: sessions.map(() => submission(userId)) });
      await db.trainingSession.createMany({ data: sessions });
      await db.trainingAttempt.createMany({ data: sessions.map(({ id, code, createdAt }) => ({
        sessionId: id, code, createdAt, status: "FAILED", mode: "submit", idempotencyKey: randomUUID(),
      })) });
    },
    async catalog() {
      const ids = Array.from({ length: 1000 }, (_, i) => prefix + i);
      await db.$transaction([
        db.exercise.createMany({ data: ids.map((id, i) => ({ id, slug: id, order: 10000 + i, category: "Ejemplo" })) }),
        db.exerciseVersion.createMany({ data: ids.map((id, i) => ({
          id, exerciseId: id, published: true, title: `Ficha de prueba ${i}`, minutes: 5, level: "INITIATION",
          description: "Metadatos sintéticos para medir el catálogo", statement: "", hints: [], constraints: [],
        })) }),
        db.exerciseVariant.createMany({ data: ids.map(versionId => ({
          versionId, language: "python", starter: "", solution: "", explanation: "",
        })) }),
      ]);
    },
    async remove() {
      await db.exercise.deleteMany({ where: { id: { startsWith: prefix } } });
      await db.user.deleteMany({ where: { id: { startsWith: prefix } } });
    },
  };
}
