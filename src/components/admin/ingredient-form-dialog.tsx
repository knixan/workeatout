"use client";

import { Pencil, Plus } from "lucide-react";
import { useId, useState, useTransition } from "react";

import { SelectField } from "@/components/forms/select-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import {
  createIngredient,
  updateIngredient,
} from "@/lib/actions/admin-ingredients";
import { notifyResult } from "@/lib/notify";
import { isUnitLocked } from "@/lib/rules/ingredient-list";
import { firstFieldErrors, type FieldErrors } from "@/lib/schemas/field-errors";
import {
  INGREDIENT_CATEGORIES,
  INGREDIENT_CATEGORY_LABELS,
  INGREDIENT_NAME_MAX,
  PORTION_ROLES,
  PORTION_ROLE_DESCRIPTIONS,
  PORTION_ROLE_LABELS,
  UNITS,
  UNIT_LABELS,
  ingredientSchema,
  type IngredientInput,
} from "@/lib/schemas/ingredient";
import type {
  AdminIngredient,
  IngredientOption,
} from "@/lib/services/ingredients";

type IngredientFormDialogProps = {
  /** Ingrediensen som ändras. Utan: en ny ingrediens. */
  ingredient?: AdminIngredient;
  /**
   * Styrs utifrån (receptformuläret): dialogen har då ingen egen knapp och
   * öppnas med `open`. Utan: en knapp som öppnar dialogen.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Namnet som står i fältet när en ny ingrediens skapas, t.ex. sökningen. */
  defaultName?: string;
  /** Anropas med den nya ingrediensen när den är skapad. */
  onCreated?: (ingredient: IngredientOption) => void;
};

const UNIT_OPTIONS = UNITS.map((unit) => ({
  value: unit,
  label: UNIT_LABELS[unit],
}));

const CATEGORY_OPTIONS = INGREDIENT_CATEGORIES.map((category) => ({
  value: category,
  label: INGREDIENT_CATEGORY_LABELS[category],
}));

const ROLE_OPTIONS = PORTION_ROLES.map((role) => ({
  value: role,
  label: PORTION_ROLE_LABELS[role],
}));

const ROLE_HELP = PORTION_ROLES.map(
  (role) => `${PORTION_ROLE_LABELS[role]}: ${PORTION_ROLE_DESCRIPTIONS[role]}`,
).join(" ");

/**
 * Skapa eller ändra en ingrediens i en dialog: namn, enhet, kategori, roll
 * vid större portioner och basvara. Enheten är låst när ingrediensen används i ett recept – servern
 * kontrollerar det också.
 */
export function IngredientFormDialog({
  ingredient,
  open: controlledOpen,
  onOpenChange,
  defaultName,
  onCreated,
}: IngredientFormDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : uncontrolledOpen;
  const setOpen = controlled
    ? (next: boolean) => onOpenChange?.(next)
    : setUncontrolledOpen;
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors<IngredientInput>>({});
  const [isStaple, setIsStaple] = useState(ingredient?.isStaple ?? false);
  const stapleId = useId();

  const editing = ingredient !== undefined;
  const unitLocked = editing && isUnitLocked(ingredient.recipeCount);

  function handleOpenChange(next: boolean) {
    // Dialogen får inte stängas medan den sparar.
    if (pending) {
      return;
    }
    setOpen(next);
    if (next) {
      // Börja om från det som är sparat varje gång dialogen öppnas.
      setErrors({});
      setIsStaple(ingredient?.isStaple ?? false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = ingredientSchema.safeParse({
      name: data.get("name"),
      // Ett avstängt fält skickas inte med – då gäller den sparade enheten.
      unit: unitLocked ? ingredient.unit : data.get("unit"),
      category: data.get("category"),
      portionRole: data.get("portionRole"),
      isStaple,
    });
    if (!parsed.success) {
      setErrors(firstFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    startTransition(async () => {
      if (editing) {
        const result = await updateIngredient({
          ...parsed.data,
          id: ingredient.id,
        });
        notifyResult(result);
        if (result.ok) {
          setOpen(false);
        }
        return;
      }

      const result = await createIngredient(parsed.data);
      notifyResult(result);
      if (result.ok) {
        onCreated?.(result.data);
        setOpen(false);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {controlled ? null : editing ? (
        <DialogTrigger
          render={
            <Button
              variant="outline"
              className="h-11 gap-2 px-4 text-sm font-semibold"
            />
          }
        >
          <Pencil aria-hidden />
          Ändra<span className="sr-only"> {ingredient.name}</span>
        </DialogTrigger>
      ) : (
        <DialogTrigger
          render={
            <Button className="h-11 gap-2 px-4 text-sm font-semibold hover:bg-primary-hover active:bg-primary-active" />
          }
        >
          <Plus aria-hidden />
          Ny ingrediens
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-5 text-sm sm:max-w-md sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {editing ? "Ändra ingrediens" : "Ny ingrediens"}
          </DialogTitle>
          <DialogDescription className="text-sm">
            Recepten anger alltid mängden i ingrediensens enhet, så att
            inköpslistan kan räkna ihop veckan.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <TextField
            name="name"
            label="Namn"
            defaultValue={ingredient?.name ?? defaultName}
            maxLength={INGREDIENT_NAME_MAX}
            autoComplete="off"
            required
            description="Sparas med små bokstäver, t.ex. ”havregryn”."
            error={errors.name}
          />
          <SelectField
            name="unit"
            label="Enhet"
            options={UNIT_OPTIONS}
            defaultValue={ingredient?.unit ?? "g"}
            disabled={unitLocked}
            description={
              unitLocked
                ? `Används i ${ingredient.recipeCount} recept – enheten går inte att ändra.`
                : "Går inte att ändra när ingrediensen används i ett recept."
            }
            error={errors.unit}
          />
          <SelectField
            name="category"
            label="Kategori i inköpslistan"
            options={CATEGORY_OPTIONS}
            defaultValue={ingredient?.category ?? "skafferi"}
            error={errors.category}
          />
          <SelectField
            name="portionRole"
            label="Roll vid större portioner"
            options={ROLE_OPTIONS}
            defaultValue={ingredient?.portionRole ?? "fast"}
            description={ROLE_HELP}
            error={errors.portionRole}
          />
          <Field orientation="horizontal" className="items-start gap-3">
            <Checkbox
              id={stapleId}
              checked={isStaple}
              onCheckedChange={setIsStaple}
              className="mt-0.5 size-5"
            />
            <FieldContent>
              <FieldLabel htmlFor={stapleId} className="text-sm font-medium">
                Basvara
              </FieldLabel>
              <FieldDescription className="text-sm">
                Kommer inte med i inköpslistan, t.ex. vatten.
              </FieldDescription>
            </FieldContent>
          </Field>
          <DialogFooter className="gap-3">
            <DialogClose
              disabled={pending}
              render={
                <Button
                  variant="outline"
                  className="h-11 text-sm font-semibold"
                />
              }
            >
              Avbryt
            </DialogClose>
            <SubmitButton
              pending={pending}
              pendingText="Sparar …"
              className="sm:w-auto sm:px-6"
            >
              {editing ? "Spara" : "Skapa ingrediens"}
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
