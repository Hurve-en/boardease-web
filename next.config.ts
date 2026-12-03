import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.0.8.19", "10.0.8.240", "192.168.254.130"],
  // The room pages used to live under /room_management; keep old links and bookmarks working.
  async redirects() {
    return [
      {source: "/room_management/add", destination: "/rooms/new", permanent: true},
      {source: "/room_management/:path*", destination: "/rooms/:path*", permanent: true},
    ];
  },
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
    ];
  },
};

export default nextConfig;
