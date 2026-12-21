import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // Prisma 7 se importa desde el cliente generado; el paquete antiguo queda prohibido.
      "no-restricted-imports": ["error", {
        paths: [{ name: "@prisma/client", message: "Importa desde src/generated/prisma/client (Prisma 7)." }],
      }],
    },
  },
  globalIgnores([
    ".next/**", "src/generated/**", "public/monaco/**", "next-env.d.ts",
    ".local/**", ".agents/**", ".opencode/**", "test-results/**", "playwright-report/**",
  ]),
]);
