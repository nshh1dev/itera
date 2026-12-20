import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prepareLogicEdition } from "./python-logic-install";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function seed() {
  const created = await prepareLogicEdition(db);
  console.log(`${created} borradores nuevos preparados. No se ha publicado contenido ni retirado el catálogo anterior.`);
  console.log("Con Piston preparado, ejecuta npm run content:python -- --apply para validar Python y activar las cuatro rutas.");
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());
