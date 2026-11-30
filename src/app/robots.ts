import type { MetadataRoute } from "next";

import { absoluteUrl, DISALLOWED_PATHS, SITE_URL } from "@/lib/rules/seo";

// /robots.txt: allt publikt får läsas, utom de inloggade delarna och API:t.
// Sidor som ska läsas men inte synas i sökresultat (t.ex. Glömt lösenord) har
// i stället robots: noindex i sin metadata – en spärr här skulle dölja den.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...DISALLOWED_PATHS],
    },
    sitemap: absoluteUrl("/sitemap.xml", SITE_URL),
  };
}
