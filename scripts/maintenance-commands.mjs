// El destino procede de compose.app.yaml. Nunca aceptar parámetros que
// permitan a pg sustituir el servidor, el puerto o el esquema.
/** @param {Record<string, string | undefined>} env */
export function assertAppTarget(env) {
  if (env.ITERA_CONTAINER !== "1" || env.ITERA_TEST_ID || env.ITERA_TEST_SUITE ||
      !/^postgresql:\/\/itera:[a-zA-Z0-9_-]+@database:5432\/itera$/.test(env.DATABASE_URL ?? "") ||
      env.PISTON_URL !== "http://piston:2000") {
    throw new Error("Destino incorrecto. Se requiere el servicio app de Itera con database:5432/itera y el Piston interno.");
  }
}

const ts = ["--import", "tsx"];
const server = ["--conditions=react-server", ...ts];
const prisma = "node_modules/prisma/build/index.js";
const commands = {
  admin: [...ts, "scripts/admin.ts"],
  doctor: ["scripts/doctor.mjs"],
  "db:migrate": [prisma, "migrate", "deploy"],
  "db:studio": ["--import", "./scripts/studio-port.mjs", prisma, "studio", "--browser", "none", "--port", "5555"],
  "db:seed": [...ts, "prisma/seed.ts"],
  "db:seed:users": [...ts, "scripts/dev-users.ts"],
  "content:python": [...server, "scripts/python-catalog.ts"],
  "content:replace": [...server, "scripts/replace-catalog.ts"],
  "content:revisions": [...ts, "scripts/content-revisions.ts"],
  "runner:setup": ["scripts/piston.mjs"],
};

/** @param {string} operation @param {string[]} args @param {Record<string, string | undefined>} env */
export function maintenanceCommand(operation, args, env) {
  if (!Object.hasOwn(commands, operation)) throw new Error("Operación de mantenimiento desconocida.");
  const catalog = operation.startsWith("content:");
  if (operation === "admin") {
    if (args.length !== 1 || !/^[^\s@]+@[^\s@]+$/.test(args[0])) throw new Error("Uso: npm run admin -- correo@ejemplo.com");
  } else if (operation === "db:seed:users") {
    if (env.ITERA_DEV_USERS !== "1" || args.length !== 1 || args[0] !== "--apply") {
      throw new Error("Los perfiles históricos requieren ITERA_DEV_USERS=1 y --apply en desarrollo.");
    }
  } else if (!catalog && args.length) {
    throw new Error("Esta operación no admite argumentos adicionales.");
  }

  const node = [...commands[operation], ...args];
  // La vista previa valida los archivos de trabajo sin necesitar una imagen.
  if (catalog && (!args.length || (args.length === 1 && args[0] === "--logic"))) return node;
  if (env.ITERA_CONTAINER === "1") {
    assertAppTarget(env);
    return node;
  }

  // Studio necesita un puerto propio. La migración usa la imagen recién
  // reconstruida incluso antes de recrear app. Ninguna orden inicia dependencias.
  const compose = ["db:studio", "db:migrate", "runner:setup"].includes(operation)
    ? ["run", "--rm", "--no-deps", "-T"]
    : ["exec", "-T"];
  if (operation === "db:studio") compose.push("--publish", "127.0.0.1:5555:5556");
  if (operation === "db:seed:users") compose.push("-e", "ITERA_DEV_USERS=1");
  return ["scripts/docker.mjs", ...compose, "app", "node", "scripts/maintenance.mjs", operation, ...args];
}
