/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["firebase-admin", "@google-cloud/firestore"],
  async redirects() {
    return [
      { source: "/hub", destination: "/", permanent: true },
      ...["/chambers", "/odds"].map((source) => ({ source, destination: "/", permanent: false })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" }],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/:edition(es|ru)/news/:id", destination: "/news/:id?edition=:edition" },
      { source: "/sitemap.xml",
        destination: "/api/sitemap",
      },
      {
        source: "/__/auth/:path*",
        destination: "https://uspolls-web.firebaseapp.com/__/auth/:path*",
      },
      {
        source: "/__/firebase/:path*",
        destination: "https://uspolls-web.firebaseapp.com/__/firebase/:path*",
      },
    ];
  },
};

export default nextConfig;
