import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // Payments were removed; old links to the pricing page land on the credits section instead.
    return [{ source: "/pricing", destination: "/#credits", permanent: false }];
  },
};

export default nextConfig;
