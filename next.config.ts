import type { NextConfig } from "next";

// PREVIEW_EXPORT=1 builds a static copy with relative asset paths,
// used for the hosted preview link. Normal builds (and Vercel) ignore it.
const preview = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(preview ? { output: "export", assetPrefix: ".", distDir: ".next-preview" } : {}),
};

export default nextConfig;
