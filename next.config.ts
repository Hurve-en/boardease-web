import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.0.8.19", "10.0.8.240", "192.168.254.130"],
  async headers() {
    return [
      {
        // Every page route (everything except /api): no framing, no MIME sniffing,
        // origin-only referrers to other sites. Not a full script CSP on purpose.
        source: "/:path((?!api(?:/|$)).*)",
        headers: [
          {key: "Content-Security-Policy", value: "frame-ancestors 'none'"},
          {key: "X-Frame-Options", value: "DENY"},
          {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
          {key: "X-Content-Type-Options", value: "nosniff"},
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {key: "Access-Control-Allow-Origin", value: "*"},
          {key: "Access-Control-Allow-Methods", value: "GET, POST, PUT, PATCH, DELETE, OPTIONS"},
          {key: "Access-Control-Allow-Headers", value: "Authorization, Content-Type, Accept"},
        ],
      },
    ];
  },
};

export default nextConfig;
