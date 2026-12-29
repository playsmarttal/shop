import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  transpilePackages: ["@playsmart/contract"],
  // The shop used to live under /shop. Old links and bookmarks keep working.
  async redirects() {
    return [
      { source: "/shop", destination: "/", permanent: false },
      { source: "/shop/:path+", destination: "/:path+", permanent: false },
    ];
  },
};

export default nextConfig;
