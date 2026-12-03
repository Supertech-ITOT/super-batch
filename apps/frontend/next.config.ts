import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { unoptimized: true },
  trailingSlash: true,
  output: "standalone",
  allowedDevOrigins: ["192.168.1.125"],
};

export default nextConfig;
