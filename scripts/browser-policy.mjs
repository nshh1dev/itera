import { createHash } from "node:crypto";

export const integrity = bytes => `sha256-${createHash("sha256").update(bytes).digest("base64")}`;
export const framePolicy = bridge => `default-src 'none'; script-src '${integrity(bridge)}' data: 'wasm-unsafe-eval'; worker-src data:; connect-src 'none'; frame-ancestors 'self'; sandbox allow-scripts`;
