import type { NextConfig } from "next";

// EXPORT=1 npm run build  ->  site static în folderul out/ (pentru previzualizare fără server)
const isExport = process.env.EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: isExport ? { unoptimized: true } : { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
