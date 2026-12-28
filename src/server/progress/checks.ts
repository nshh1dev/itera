import { Prisma } from "@/generated/prisma/client";

// Ambas tablas de intentos usan estos estados. El diario admite cualquier
// ejecución terminada. Las estadísticas de aciertos y fallos solo admiten
// comprobaciones completas. El diagnóstico se excluye en las lecturas de Rutas.
export const completed = { status: { in: ["PASSED", "FAILED"] } } satisfies Prisma.SubmissionWhereInput;
export const checked = { ...completed, mode: "submit" };

// En las consultas agregadas, «a» es Submission o TrainingAttempt.
export const completedSql = Prisma.sql`a.status::text IN (${Prisma.join(completed.status.in)})`;
export const checkedSql = Prisma.sql`a.mode = ${checked.mode} AND ${completedSql}`;
