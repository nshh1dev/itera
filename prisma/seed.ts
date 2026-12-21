import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prepareLogicEdition } from "./python-logic-install";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function seed() {
  const created = await prepareLogicEdition(db);
  console.log(`${created} borradores nuevos preparados. No se ha publicado contenido ni retirado el catálogo anterior.`);
  if (process.env.ITERA_CONTAINER === "1") console.log("Para activar las cuatro rutas con autorización explícita, consulta docs/recorrido-python.md.");
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());
