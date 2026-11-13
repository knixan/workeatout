import type { MetadataRoute } from "next";

import { env } from "@/lib/env";
import { absoluteUrl, DISALLOWED_PATHS } from "@/lib/rules/seo";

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
    sitemap: absoluteUrl("/sitemap.xml", env.BETTER_AUTH_URL),
  };
}
