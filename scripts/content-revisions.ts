import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { prepareLogicEdition } from "../prisma/python-logic-install";
import { editions } from "../content/python/exercises/python-logic-edition";
import { inspectPythonTransition, requireReviewed } from "../prisma/python-transition";
import { validateMaterials } from "../prisma/python-material";

// Compatibilidad con el comando editorial anterior. --apply solo prepara borradores.
async function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    const { release: logicRelease, sources: logicSources } = editions.at(-1)!;
    validateMaterials(editions);
    requireReviewed(inspectPythonTransition(logicRelease, logicSources, [], editions.slice(0, -1)));
    console.log(`${logicRelease.id}: ${logicSources.length} actividades. Usa --apply para preparar borradores sin publicar.`);
    return;
  }
  if (args.length !== 1 || args[0] !== "--apply") throw new Error("Uso: npm run content:revisions -- [--apply]");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    console.log(await prepareLogicEdition(db), "borradores de lógica preparados. No se ha publicado contenido.");
  } finally { await db.$disconnect(); }
}

main().catch(error => { console.error(error instanceof Error ? error.message : "No se pudieron preparar las revisiones."); process.exitCode = 1; });
