/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // React Grab abre el fuente hablando con "/__open-in-editor", pero App Router
  // no permite carpetas de ruta que empiecen con "_" (private folder), así que
  // el route vive en /dev-abrir-editor y este rewrite repone la URL que espera.
  // Solo en desarrollo. Cambiar este archivo requiere reiniciar el dev server.
  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }
    return [
      {
        source: "/__open-in-editor",
        destination: "/dev-abrir-editor",
      },
    ];
  },
};

export default nextConfig;
