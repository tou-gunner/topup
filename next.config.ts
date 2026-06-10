import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s3.mcins.la",
        pathname: "/topup/**",
      },
    ],
  },
};

export default nextConfig;
