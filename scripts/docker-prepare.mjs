import { spawnSync } from "node:child_process";
import { assertAppTarget } from "./maintenance-commands.mjs";

// Preparación explícita, nunca se ejecuta al arrancar la aplicación.
assertAppTarget(process.env);
for (const args of [
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  ["node_modules/tsx/dist/cli.mjs", "prisma/seed.ts"],
  ["scripts/piston.mjs"],
]) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log("Borradores y entorno de Python preparados. Para activar una instalación nueva, ejecuta content:python -- --apply dentro del contenedor.");
