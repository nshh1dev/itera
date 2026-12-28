import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  allowedDevOrigins: ["127.0.0.1"],
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  experimental: { serverActions: { bodySizeLimit: "12mb" }, agentUpgrade: "security" },
  async redirects() {
    return [
      { source: "/", destination: "/inicio", permanent: false },
      { source: "/ejercicios", destination: "/rutas", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};
// Solo las entradas del recorrido local. La instalación conserva sus rutas y acciones.
const preview: NextConfig = {
  agentRules: false,
  output: "export",
  pageExtensions: ["web.tsx"],
  distDir: ".local/recorrido-web",
  images: { unoptimized: true },
};
export default process.env.ITERA_WEB_PREVIEW === "1" ? preview : config;
