import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { env } from "@/lib/env";
import { recipePath, trainingForForm } from "@/lib/routes";
import { absoluteUrl, SITEMAP_PATHS } from "@/lib/rules/seo";
import { TRAINING_FORM_IDS } from "@/lib/schemas/training";
import { listPublishedRecipeSlugs } from "@/lib/services/recipes";

// /sitemap.xml: de publika sidorna, varje träningsupplägg och alla publicerade
// recept. Byggs vid varje anrop (connection), så att nya recept kommer med
// direkt – och så att bygget inte behöver någon databas.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const recipes = await listPublishedRecipeSlugs();
  const url = (path: string) => absoluteUrl(path, env.BETTER_AUTH_URL);

  return [
    ...SITEMAP_PATHS.map(({ path, priority, changeFrequency }) => ({
      url: url(path),
      priority,
      changeFrequency,
    })),
    ...TRAINING_FORM_IDS.map((form) => ({
      url: url(trainingForForm(form)),
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
    ...recipes.map((recipe) => ({
      url: url(recipePath(recipe.slug)),
      lastModified: recipe.updatedAt,
      priority: 0.8,
      changeFrequency: "monthly" as const,
      ...(recipe.imageUrl ? { images: [recipe.imageUrl] } : {}),
    })),
  ];
}
