
/** @type {import("next").NextConfig} */

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },

  typescript: {
    ignoreBuildErrors: false,
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
    ...(process.env.APK_BUILD === "1"
      ? { unoptimized: true }
      : {}),
  },

  allowedDevOrigins: ["10.16.29.110"],

  ...(process.env.APK_BUILD === "1"
    ? { output: "export" }
    : {}),
};

export default nextConfig;
