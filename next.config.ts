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
function webExport(): NextConfig {
  const { ITERA_WEB_TARGET: target, NEXT_PUBLIC_ITERA_RELEASE: release } = process.env;
  // Next puede vaciar distDir. Solo se admite el destino nuevo de build:web.
  if (!target || !/^web-[a-zA-Z0-9]{6}$/.test(target) || !release) throw new Error("Usa npm run build:web.");
  return {
    agentRules: false,
    output: "export",
    pageExtensions: ["web.tsx"],
    distDir: `.local/${target}/web`,
    generateBuildId: () => release,
    images: { unoptimized: true },
  };
}
export default process.env.ITERA_WEB_PREVIEW === "1" ? webExport() : config;
