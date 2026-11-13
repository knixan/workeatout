import {
  recipeJsonLd,
  serializeJsonLd,
  type RecipeForSeo,
} from "@/lib/rules/seo";

// Receptets strukturerade data för sökmotorer (schema.org/Recipe). Syns inte
// på sidan. serializeJsonLd gör att text i receptet inte kan bryta taggen.
export function RecipeJsonLd({
  recipe,
  url,
}: {
  recipe: RecipeForSeo;
  url: string;
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(recipeJsonLd(recipe, url)),
      }}
    />
  );
}
