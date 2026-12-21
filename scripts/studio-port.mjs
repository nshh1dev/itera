import { createConnection, createServer } from "node:net";
import { assertAppTarget } from "./maintenance-commands.mjs";

// Prisma Studio escucha en el loopback del contenedor y comprueba el origen
// con su propio puerto. Mantener el 5555 en ambos extremos, incluido el navegador.
assertAppTarget(process.env);
createServer(client => {
  const studio = createConnection(5555, "127.0.0.1");
  client.on("error", () => studio.destroy());
  studio.on("error", () => client.destroy());
  client.pipe(studio).pipe(client);
}).listen(5556, "0.0.0.0").unref();
