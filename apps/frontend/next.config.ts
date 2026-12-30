import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { unoptimized: true },
  trailingSlash: true,
  output: "standalone",
  allowedDevOrigins: ["192.168.1.125"],
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "date-fns", "radix-ui", "motion"],
  },
};

export default nextConfig;
