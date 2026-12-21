import { readFileSync } from "node:fs";
import cli from "../docker/cli.json" with { type: "json" };

// Los lanzadores anteriores usaban la distribución predeterminada. Una
// instalación con -Distribution guarda su elección fuera del contexto Docker.
export function wslDistribution(path = new URL("../.local/docker-wsl.txt", import.meta.url)) {
  try {
    const name = readFileSync(path, "utf8").trim();
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name)) throw new Error("Distribución WSL no válida en .local/docker-wsl.txt.");
    return name;
  } catch (error) {
    if (error.code === "ENOENT") return cli.distribution;
    throw error;
  }
}

const distribution = process.platform === "win32" ? wslDistribution() : cli.distribution;

/** @param {string} output */
export function wslRunning(output, name = distribution) {
  return output.replaceAll("\0", "").split(/\r?\n/).some(line => line.trim().toLowerCase() === name.toLowerCase());
}

/** @param {string[]} args @param {string} [platform] @param {string} [name] */
export function dockerCommand(args, platform = process.platform, name = distribution) {
  return platform === "win32"
    ? ["wsl.exe", ["-d", name, "-u", "root", "--exec", "docker", ...args]]
    : ["docker", args];
}

/** @param {string[]} args @param {boolean} [development] */
export function composeArgs(args, development = false) {
  // En mantenimiento no dejar que un .env antiguo seleccione otra instalación.
  return [...cli.compose, "-f", development ? "compose.dev.yaml" : "compose.yaml", ...args];
}
