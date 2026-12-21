import { spawnSync } from "node:child_process";
import { maintenanceCommand } from "./maintenance-commands.mjs";

const [operation, ...args] = process.argv.slice(2);
try {
  const command = maintenanceCommand(operation, args, process.env);
  const result = spawnSync(process.execPath, command, { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
  if (operation === "doctor" && process.exitCode && process.env.ITERA_CONTAINER !== "1") {
    console.error("Comprueba el motor Docker y npm run docker:status. Para iniciar Itera, usa npm run docker:up.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
