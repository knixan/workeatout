import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { ROUTES } from "@/lib/routes";
import {
  MEALS,
  MEAL_LABELS,
  RECIPE_STATUSES,
  RECIPE_STATUS_LABELS,
  RECIPE_TITLE_MAX,
  type AdminRecipeFilter,
} from "@/lib/schemas/recipe";

type AdminRecipeFilterProps = {
  filter: AdminRecipeFilter;
};

const selectClass =
  "w-full [&_select]:h-11 [&_select]:pr-9 [&_select]:pl-3 [&_select]:text-base [&>svg]:right-3 [&>svg]:size-4";

/**
 * Sök på titel och filtrera på måltid och status. Filtret hamnar i adressen
 * (/admin/recept?sok=gröt&maltid=frukost): fungerar utan JavaScript, och
 * `Form` byter sida utan att ladda om.
 */
export function AdminRecipeFilterForm({ filter }: AdminRecipeFilterProps) {
  const { search, meal, status } = filter;
  const active =
    search !== undefined || meal !== undefined || status !== undefined;
  // Nytt filter = nya fält, så att de visar det som står i adressen.
  const key = `${search}-${meal}-${status}`;

  return (
    <Form
      key={key}
      action={ROUTES.adminRecipes}
      role="search"
      aria-label="Sök och filtrera recept"
      className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center"
    >
      <div className="relative min-w-0">
        <label htmlFor="recept-sok" className="sr-only">
          Sök på titel
        </label>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="recept-sok"
          name="sok"
          type="search"
          defaultValue={search}
          maxLength={RECIPE_TITLE_MAX}
          placeholder="Sök recept"
          autoComplete="off"
          className="h-11 pl-9 text-base md:text-base"
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:contents">
        <div>
          <label htmlFor="recept-maltid" className="sr-only">
            Måltid
          </label>
          <NativeSelect
            id="recept-maltid"
            name="maltid"
            defaultValue={meal ?? ""}
            className={selectClass}
          >
            <NativeSelectOption value="">Alla måltider</NativeSelectOption>
            {MEALS.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {MEAL_LABELS[value]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div>
          <label htmlFor="recept-status" className="sr-only">
            Status
          </label>
          <NativeSelect
            id="recept-status"
            name="status"
            defaultValue={status ?? ""}
            className={selectClass}
          >
            <NativeSelectOption value="">Alla</NativeSelectOption>
            {RECIPE_STATUSES.map((value) => (
              <NativeSelectOption key={value} value={value}>
                {RECIPE_STATUS_LABELS[value]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="submit"
          variant="outline"
          className="h-11 flex-1 px-4 text-sm font-semibold sm:flex-none"
        >
          Filtrera
        </Button>
        {active && (
          <Link
            href={ROUTES.adminRecipes}
            className="inline-flex h-11 items-center px-2 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Visa alla
          </Link>
        )}
      </div>
    </Form>
  );
}
