import { RecipesSkeleton } from "@/components/recipes/recipes-skeleton";

// Gäller bara children-sloten – receptdialogen (@modal) påverkas inte.
export default function Loading() {
  return <RecipesSkeleton />;
}
