import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/lib/routes";
import { INGREDIENT_NAME_MAX } from "@/lib/schemas/ingredient";

type IngredientSearchProps = {
  /** Nuvarande sökning, eller undefined. */
  search: string | undefined;
};

/**
 * Sök på namn. Sökningen hamnar i adressen (/admin/ingredienser?sok=gryn):
 * fungerar utan JavaScript, och `Form` byter sida utan att ladda om.
 */
export function IngredientSearch({ search }: IngredientSearchProps) {
  return (
    <Form
      action={ROUTES.adminIngredients}
      role="search"
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor="ingrediens-sok" className="sr-only">
        Sök ingrediens
      </label>
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="ingrediens-sok"
          name="sok"
          type="search"
          // Ny sökning = nytt fält, så att det visar det som står i adressen.
          key={search}
          defaultValue={search}
          maxLength={INGREDIENT_NAME_MAX}
          placeholder="Sök ingrediens"
          autoComplete="off"
          className="h-11 pl-9 text-base md:text-base"
        />
      </div>
      <Button
        type="submit"
        variant="outline"
        className="h-11 px-4 text-sm font-semibold"
      >
        Sök
      </Button>
      {search && (
        <Link
          href={ROUTES.adminIngredients}
          className="inline-flex h-11 items-center px-2 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Visa alla
        </Link>
      )}
    </Form>
  );
}
