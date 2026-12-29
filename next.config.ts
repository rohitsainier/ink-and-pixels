import type { NextConfig } from "next";

const shared: NextConfig = { poweredByHeader: false };

/** Normal hosting: a Node server with the contact API, resized images and security headers. */
const server: NextConfig = {
  ...shared,
  // Files named *.server.ts need a server and are left out of the static build.
  pageExtensions: ["server.ts", "tsx", "ts"],
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/media/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

/** GitHub Pages: plain files only. Built by `npm run build:pages`. */
const pages: NextConfig = {
  ...shared,
  output: "export",
  distDir: ".next-pages",
  typescript: { tsconfigPath: "tsconfig.pages.json" }, // keeps it apart from a running dev server
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  pageExtensions: ["tsx", "ts"],
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", deviceSizes: [640, 960, 1440, 1920], imageSizes: [320] },
};

export default process.env.NEXT_PUBLIC_SERVERLESS === "1" ? pages : server;
