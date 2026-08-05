import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Incluye el archivo y el overhead de multipart; la acción valida imágenes de hasta 6 MB.
      bodySizeLimit: "7mb",
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media.api-sports.io" }],
  },
};

export default nextConfig;
