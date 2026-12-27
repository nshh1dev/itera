export const suites = {
  simulated: "tests/playwright.config.ts",
  real: "tests/playwright.real.config.ts",
  docker: "tests/playwright.docker.config.ts",
  logic: "tests/playwright.logic.config.ts",
  baseline: "tests/playwright.baseline.config.ts",
};

export const simulatedPiston = "http://127.0.0.1:2001";
export const realPiston = "http://piston:2000";

export const integrations = {
  accounts: "tests/integration/account-administration.integration.ts",
  profiles: "tests/integration/dev-users.integration.ts",
  install: "tests/integration/logic-install.integration.ts",
  evolution: "tests/integration/catalog-update.integration.ts",
};

/** @param {string} suite */
export function pistonFor(suite) {
  if (suite === "simulated" || Object.hasOwn(integrations, suite)) return simulatedPiston;
  if (suite === "prepare" || Object.hasOwn(suites, suite)) return realPiston;
  throw new Error("Configuración de navegador desconocida.");
}

/** @param {{language: string, version: string}[]} runtimes */
export function requirePython(runtimes) {
  if (!runtimes.some(item => item.language === "python" && item.version === "3.12.0")) {
    throw new Error("Falta Python 3.12.0 en Piston de pruebas. Ejecuta npm run docker:test:prepare.");
  }
}

/** @param {Record<string, string | undefined>} env @param {string} [expected] */
export function assertTestTarget(env, expected) {
  const id = env.ITERA_TEST_ID ?? "";
  const suite = env.ITERA_TEST_SUITE ?? "";
  if ((expected && suite !== expected) || !/^[a-f0-9]{16}$/.test(id) || env.ITERA_CONTAINER !== "1" ||
      !new RegExp(`^postgresql://itera_test:[a-f0-9]{48}@test-db:5432/itera_e2e_${id}$`).test(env.DATABASE_URL ?? "") ||
      env.BETTER_AUTH_URL !== "http://127.0.0.1:3000" ||
      env.PISTON_URL !== pistonFor(suite)) {
    throw new Error("Destino de pruebas no válido. Usa el lanzador Docker con una base temporal independiente.");
  }
}
