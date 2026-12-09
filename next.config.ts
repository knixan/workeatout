import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // Receptbilder från UploadThing: https://<app-id>.ufs.sh/f/<key>, utan
    // query. Samma mönster som isUploadThingFileUrl (src/lib/rules/upload.ts).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.ufs.sh",
        pathname: "/f/**",
        search: "",
      },
    ],
  },
  async headers() {
    return [
      {
        // Android-appen (#87): installeras i stället för att visas som text.
        source: "/app/:file*.apk",
        headers: [
          {
            key: "Content-Type",
            value: "application/vnd.android.package-archive",
          },
          { key: "Content-Disposition", value: "attachment" },
        ],
      },
      {
        // Service workern (#35) får aldrig cachas, annars dröjer det innan en
        // ny version når telefonerna.
        source: "/serwist/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// withSerwist lägger till esbuild i serverExternalPackages (bygger sw.js).
export default withSerwist(nextConfig);
