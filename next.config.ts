import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  experimental: {
    serverActions: {
      allowedOrigins: ["fusion-lets.apps.grok.bot"],
    },
  },
};

export default nextConfig;
