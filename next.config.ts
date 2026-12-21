import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The rubric package ships TypeScript source inside this workspace.
  transpilePackages: ["@allegoricallife/rubric"],
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The archive is listed on the calibrator page; its entries live under /incidents/.
  redirects: async () => [
    { source: "/incidents", destination: "/rubric/compare#archive", permanent: false },
  ],
  // Superseded paper PDFs stay downloadable for old links but leave search results.
  headers: async () => [
    {
      source: "/paper/allegorical-life-and-allegorical-theology-conceptual-framework-v1.2.pdf",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
