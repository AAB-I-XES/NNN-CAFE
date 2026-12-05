import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: [
    "**.run.app",
    "**.aistudio.google.com",
    "**.googleusercontent.com",
  ],
};

export default nextConfig;
