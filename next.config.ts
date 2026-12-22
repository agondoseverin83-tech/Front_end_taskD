import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: { unoptimized: true },
  async rewrites() {
    return [
      { source: "/api/identity/:path*", destination: "http://localhost:3012/api/v1/:path*" },
      { source: "/api/offer/:path*", destination: "http://localhost:3013/api/v1/:path*" },
    ];
  },
};

export default nextConfig;