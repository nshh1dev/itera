import { randomBytes } from "node:crypto";

// Solo para next build: al recoger las rutas se inicializan Prisma y Better Auth.
// No heredar la base ni el secreto de la instalación, ni escribir un .env.
process.env.DATABASE_URL = "postgresql://build:build@127.0.0.1:1/build";
process.env.BETTER_AUTH_URL = "http://127.0.0.1:3000";
process.env.BETTER_AUTH_SECRET = randomBytes(48).toString("hex");
process.env.NEXT_TELEMETRY_DISABLED = "1";
