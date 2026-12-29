import type { NextConfig } from "next";

const luzmoApiHost = process.env.LUZMO_API_HOST || "https://api.luzmo.com";

const nextConfig: NextConfig = {
  transpilePackages: ["@luzmo/react-embed", "@luzmo/embed"],
  serverExternalPackages: ["@luzmo/nodejs-sdk"],
  // Luzmo's realtime endpoint returns 404 without its trailing slash, so keep
  // Next.js from redirecting it away and proxy that form explicitly.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: "/realtime/:path*/",
        destination: `${luzmoApiHost}/realtime/:path*/`,
      },
      {
        source: "/0.1.0/:path*",
        destination: `${luzmoApiHost}/0.1.0/:path*`,
      },
      {
        source: "/realtime/:path*",
        destination: `${luzmoApiHost}/realtime/:path*`,
      },
    ];
  },
};

export default nextConfig;
