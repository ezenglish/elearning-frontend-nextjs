import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/schedule",
        destination: "/dashboard/student/schedule",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
