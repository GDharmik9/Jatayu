import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@jatayu/types", "@jatayu/physics", "@jatayu/ai"],
};

export default nextConfig;
