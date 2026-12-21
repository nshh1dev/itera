import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Generar el cliente no requiere base. Para migrar, Compose aporta la URL.
  datasource: { url: process.env.DATABASE_URL },
});
