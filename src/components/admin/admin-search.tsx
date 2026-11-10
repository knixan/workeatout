import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AdminSearchProps = {
  /** Sidan sökningen gäller, t.ex. ROUTES.adminIngredients. */
  action: string;
  /** Nuvarande sökning, eller undefined. */
  search: string | undefined;
  /** Id för fältet – unikt på sidan. */
  id: string;
  /** Etiketten för skärmläsare och platshållaren, t.ex. "Sök ingrediens". */
  label: string;
  maxLength: number;
};

/**
 * Sökfältet på adminsidorna. Sökningen hamnar i adressen (?sok=gryn):
 * fungerar utan JavaScript, och `Form` byter sida utan att ladda om.
 * En ny sökning börjar alltid på första sidan.
 */
export function AdminSearch({
  action,
  search,
  id,
  label,
  maxLength,
}: AdminSearchProps) {
  return (
    <Form
      action={action}
      role="search"
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={id}
          name="sok"
          type="search"
          // Ny sökning = nytt fält, så att det visar det som står i adressen.
          key={search}
          defaultValue={search}
          maxLength={maxLength}
          placeholder={label}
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
          href={action}
          className="inline-flex h-11 items-center px-2 text-sm font-medium text-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Visa alla
        </Link>
      )}
    </Form>
  );
}
