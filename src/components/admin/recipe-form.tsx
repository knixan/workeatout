"use client";

import { Plus, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState, useTransition } from "react";

import { IngredientFormDialog } from "@/components/admin/ingredient-form-dialog";
import { IngredientPickerDialog } from "@/components/admin/ingredient-picker-dialog";
import {
  RecipeImageField,
  type RecipeImageValue,
} from "@/components/admin/recipe-image-field";
import {
  RecipeIngredientRow,
  type IngredientRowValue,
} from "@/components/admin/recipe-ingredient-row";
import { SelectField } from "@/components/forms/select-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { createRecipe, updateRecipe } from "@/lib/actions/admin-recipes";
import { notifyResult } from "@/lib/notify";
import { adminRecipePath, recipePath } from "@/lib/routes";
import {
  isOutsideKcalSpan,
  kcalSpanText,
  type MealKcalSpans,
} from "@/lib/rules/day-kcal";
import { slugify } from "@/lib/rules/slug";
import {
  firstFieldErrors,
  listError,
  listItemErrors,
  type FieldErrors,
} from "@/lib/schemas/field-errors";
import { checkAmountForUnit } from "@/lib/schemas/ingredient";
import {
  MEALS,
  MEAL_LABELS,
  PREP_TIME_MAX_MINUTES,
  RECIPE_ERRORS,
  RECIPE_INSTRUCTIONS_MAX,
  RECIPE_TITLE_MAX,
  recipeSchema,
  nutritionSchema,
  type Meal,
  type RecipeInput,
} from "@/lib/schemas/recipe";
import type { AdminRecipeDetail } from "@/lib/services/admin-recipes";
import type { IngredientOption } from "@/lib/services/ingredients";

type RecipeFormProps = {
  /** Receptet som ändras. Utan: ett nytt recept. */
  recipe?: AdminRecipeDetail;
  /** Alla ingredienser att välja bland. */
  ingredients: IngredientOption[];
  /** Kcal-spannet per måltid bland de publicerade recepten (riktlinjen, #67). */
  kcalSpans: MealKcalSpans;
};

type RowErrors = Record<number, Record<string, string>>;

/** Vilken rad ingrediensväljaren fyller i: en ny rad eller en befintlig. */
type PickerTarget = { row: "new" } | { row: number };

const MEAL_OPTIONS = MEALS.map((meal) => ({
  value: meal,
  label: MEAL_LABELS[meal],
}));

/** Mängden från databasen ("1.5") som den skrivs på svenska ("1,5"). */
function amountText(amount: string | null): string {
  return amount === null ? "" : amount.replace(".", ",");
}

/**
 * Skapa eller ändra ett recept: titel, adress, måltid, tid, bild,
 * ingredienser, Gör så här och näringsvärden. Samma zod-schema som servern
 * (recipeSchema), så att felen syns direkt under fälten. Servern kontrollerar
 * allt igen.
 */
export function RecipeForm({
  recipe,
  ingredients,
  kcalSpans,
}: RecipeFormProps) {
  const router = useRouter();
  const editing = recipe !== undefined;
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const [title, setTitle] = useState(recipe?.title ?? "");
  const [slug, setSlug] = useState(recipe?.slug ?? "");
  // Ett nytt recept får adressen från titeln tills admin skriver en egen.
  // Ett befintligt behåller sin – annars slutar delade länkar att fungera.
  const [slugEdited, setSlugEdited] = useState(editing);
  const [published, setPublished] = useState(false);
  // Måltiden följs för bilden (utan egen bild visas måltidens) och för
  // kcal-riktlinjen.
  const [meal, setMeal] = useState<Meal | null>(recipe?.meal ?? null);
  // Kcal följs för varningen när värdet hamnar utanför måltidens spann.
  const [kcalText, setKcalText] = useState(
    recipe?.kcal === undefined ? "" : String(recipe.kcal),
  );
  const kcalSpan = meal ? kcalSpans[meal] : undefined;
  const parsedKcal = nutritionSchema.shape.kcal.safeParse(kcalText);
  const kcalOutside =
    kcalSpan !== undefined &&
    parsedKcal.success &&
    isOutsideKcalSpan(parsedKcal.data, kcalSpan);

  const [image, setImage] = useState<RecipeImageValue>(
    recipe?.imageKey && recipe.imageUrl
      ? { key: recipe.imageKey, url: recipe.imageUrl }
      : null,
  );
  // Bilden som är sparad på receptet. En annan bild i formuläret är osparad
  // och raderas om admin byter den igen (RecipeImageField).
  const [savedImageKey, setSavedImageKey] = useState(recipe?.imageKey ?? null);
  const [uploading, setUploading] = useState(false);

  // Nycklar för React: de sparade raderna har varsin ingrediens (unik i
  // receptet), nya rader får ett löpnummer när de läggs till.
  const nextKey = useRef(0);
  const newKey = () => `ny-${nextKey.current++}`;
  const [rows, setRows] = useState<IngredientRowValue[]>(() =>
    (recipe?.ingredients ?? []).map((row) => ({
      key: row.ingredientId,
      ingredientId: row.ingredientId,
      amount: amountText(row.amount),
      note: row.note ?? "",
    })),
  );

  // Ingredienser som skapas i formuläret läggs till här, så att de syns
  // direkt – sidan laddas inte om.
  const [created, setCreated] = useState<IngredientOption[]>([]);
  const options = useMemo(() => {
    const ids = new Set(ingredients.map((ingredient) => ingredient.id));
    return [...ingredients, ...created.filter((c) => !ids.has(c.id))];
  }, [ingredients, created]);
  const byId = useMemo(
    () => new Map(options.map((ingredient) => [ingredient.id, ingredient])),
    [options],
  );
  const usedIds = useMemo(
    () => new Set(rows.map((row) => row.ingredientId)),
    [rows],
  );

  const [errors, setErrors] = useState<FieldErrors<RecipeInput>>({});
  const [rowErrors, setRowErrors] = useState<RowErrors>({});

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>({
    row: "new",
  });
  /** Namnet på ingrediensen som skapas, eller null när dialogen är stängd. */
  const [newIngredientName, setNewIngredientName] = useState<string | null>(
    null,
  );

  const publishedId = useId();
  const instructionsId = useId();
  const ingredientsHeadingId = useId();

  function openPicker(target: PickerTarget) {
    setPickerTarget(target);
    setPickerOpen(true);
  }

  function selectIngredient(ingredient: IngredientOption) {
    if (pickerTarget.row === "new") {
      setRows((current) => [
        ...current,
        { key: newKey(), ingredientId: ingredient.id, amount: "", note: "" },
      ]);
    } else {
      const index = pickerTarget.row;
      setRows((current) =>
        current.map((row, i) =>
          i === index ? { ...row, ingredientId: ingredient.id } : row,
        ),
      );
    }
    setRowErrors({});
  }

  function moveRow(index: number, direction: -1 | 1) {
    setRows((current) => {
      const next = [...current];
      const target = index + direction;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setRowErrors({});
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, i) => i !== index));
    setRowErrors({});
  }

  function focusFirstError() {
    // Efter nästa rendering, när felen syns.
    requestAnimationFrame(() => {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) {
      return;
    }
    const data = new FormData(event.currentTarget);
    const input = {
      title,
      slug,
      meal: data.get("meal"),
      prepTimeMinutes: data.get("prepTimeMinutes"),
      instructions: data.get("instructions"),
      kcal: data.get("kcal"),
      protein: data.get("protein"),
      carbs: data.get("carbs"),
      fat: data.get("fat"),
      published,
      imageKey: image?.key ?? null,
      ingredients: rows.map(({ ingredientId, amount, note }) => ({
        ingredientId,
        amount,
        note,
      })),
    };

    const parsed = recipeSchema.safeParse(input);
    const nextErrors: FieldErrors<RecipeInput> = parsed.success
      ? {}
      : firstFieldErrors(parsed.error);
    const nextRowErrors: RowErrors = parsed.success
      ? {}
      : listItemErrors(parsed.error, "ingredients");
    // Felen för raderna visas på raderna – här bara felet för hela listan.
    nextErrors.ingredients = parsed.success
      ? undefined
      : listError(parsed.error, "ingredients");

    // Enheten finns inte i schemat – samma kontroll som servern gör.
    if (parsed.success) {
      parsed.data.ingredients.forEach((row, index) => {
        const unit = byId.get(row.ingredientId)?.unit;
        const message = unit && checkAmountForUnit(unit, row.amount);
        if (message) {
          nextRowErrors[index] = { ...nextRowErrors[index], amount: message };
        }
      });
    }

    setErrors(nextErrors);
    setRowErrors(nextRowErrors);
    if (!parsed.success || Object.keys(nextRowErrors).length > 0) {
      focusFirstError();
      return;
    }

    startTransition(async () => {
      if (editing) {
        // updateRecipeSchema tar bort published – publiceringen har en egen knapp.
        const result = await updateRecipe({ ...parsed.data, id: recipe.id });
        notifyResult(result);
        if (result.ok) {
          setSavedImageKey(parsed.data.imageKey);
        } else if (result.error === RECIPE_ERRORS.slugTaken) {
          setErrors({ slug: result.error });
        }
        return;
      }

      const result = await createRecipe(parsed.data);
      notifyResult(result);
      if (result.ok) {
        // Bilden är sparad – den ska inte raderas när formuläret byter sida.
        setSavedImageKey(parsed.data.imageKey);
        router.replace(adminRecipePath(result.data.id));
      } else if (result.error === RECIPE_ERRORS.slugTaken) {
        setErrors({ slug: result.error });
      }
    });
  }

  return (
    <>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-8"
      >
        <section className="flex flex-col gap-5">
          <TextField
            name="title"
            label="Titel"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugEdited) {
                setSlug(slugify(event.target.value));
              }
            }}
            maxLength={RECIPE_TITLE_MAX}
            autoComplete="off"
            required
            error={errors.title}
          />
          <TextField
            name="slug"
            label="Adress"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugEdited(true);
            }}
            maxLength={RECIPE_TITLE_MAX}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            description={
              editing
                ? `${recipePath(slug || "…")} – byter du adressen slutar gamla länkar att fungera.`
                : `${recipePath(slug || "…")} – skapas från titeln.`
            }
            error={errors.slug}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              name="meal"
              label="Måltid"
              options={
                editing
                  ? MEAL_OPTIONS
                  : [{ value: "", label: "Välj måltid" }, ...MEAL_OPTIONS]
              }
              defaultValue={recipe?.meal ?? ""}
              onChange={(event) =>
                setMeal(MEALS.find((m) => m === event.target.value) ?? null)
              }
              required
              error={errors.meal}
            />
            <TextField
              name="prepTimeMinutes"
              label="Tillagningstid (minuter)"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={recipe?.prepTimeMinutes}
              description={`Högst ${PREP_TIME_MAX_MINUTES} minuter.`}
              required
              error={errors.prepTimeMinutes}
            />
          </div>
        </section>

        <RecipeImageField
          value={image}
          savedKey={savedImageKey}
          onChange={setImage}
          meal={meal}
          disabled={pending}
          onUploadingChange={setUploading}
        />

        <section aria-labelledby={ingredientsHeadingId}>
          <h2
            id={ingredientsHeadingId}
            className="font-heading text-lg font-semibold"
          >
            Ingredienser
          </h2>
          <p className="text-sm text-muted-foreground">
            För 1 portion. Mängden anges i ingrediensens enhet, så att
            inköpslistan kan räkna ihop veckan.
          </p>

          {rows.length > 0 && (
            <ol className="mt-3 flex flex-col gap-3">
              {rows.map((row, index) => (
                <RecipeIngredientRow
                  key={row.key}
                  row={row}
                  ingredient={byId.get(row.ingredientId)}
                  index={index}
                  count={rows.length}
                  errors={rowErrors[index]}
                  onChange={(next) =>
                    setRows((current) =>
                      current.map((r, i) => (i === index ? next : r)),
                    )
                  }
                  onChangeIngredient={() => openPicker({ row: index })}
                  onMove={(direction) => moveRow(index, direction)}
                  onRemove={() => removeRow(index)}
                />
              ))}
            </ol>
          )}

          {errors.ingredients && (
            <p className="mt-2 text-sm text-destructive" role="alert">
              {errors.ingredients}
            </p>
          )}

          <Button
            type="button"
            variant="outline"
            className="mt-3 h-11 w-full gap-2 px-4 text-sm font-semibold sm:w-auto"
            onClick={() => openPicker({ row: "new" })}
          >
            <Plus aria-hidden />
            Lägg till ingrediens
          </Button>
        </section>

        <section>
          <Field data-invalid={errors.instructions ? true : undefined}>
            <FieldLabel
              htmlFor={instructionsId}
              className="font-heading text-lg font-semibold"
            >
              Gör så här
            </FieldLabel>
            <FieldDescription
              id={`${instructionsId}-hjalp`}
              className="text-sm"
            >
              Ett steg per rad. Radbrytningarna syns på receptsidan.
            </FieldDescription>
            <Textarea
              id={instructionsId}
              name="instructions"
              defaultValue={recipe?.instructions}
              maxLength={RECIPE_INSTRUCTIONS_MAX}
              rows={8}
              aria-invalid={errors.instructions ? true : undefined}
              aria-describedby={`${instructionsId}-hjalp ${instructionsId}-fel`}
              className="min-h-40 px-3 text-base md:text-base"
            />
            <FieldError id={`${instructionsId}-fel`} className="text-sm">
              {errors.instructions}
            </FieldError>
          </Field>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold">
            Näringsvärden per portion
          </h2>
          <p className="text-sm text-muted-foreground">
            Uppskattningar – visas som ”ca” på receptsidan. Heltal.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <TextField
              name="kcal"
              label="Kcal"
              inputMode="numeric"
              autoComplete="off"
              value={kcalText}
              onChange={(event) => setKcalText(event.target.value)}
              error={errors.kcal}
            />
            <TextField
              name="protein"
              label="Protein (g)"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={recipe?.protein}
              error={errors.protein}
            />
            <TextField
              name="carbs"
              label="Kolhydrater (g)"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={recipe?.carbs}
              error={errors.carbs}
            />
            <TextField
              name="fat"
              label="Fett (g)"
              inputMode="numeric"
              autoComplete="off"
              defaultValue={recipe?.fat}
              error={errors.fat}
            />
          </div>
          {/* Riktlinjen (#67): en varning, inget fel. Receptet går att spara ändå. */}
          <p role="status" className="mt-3 text-sm">
            {kcalSpan &&
              meal &&
              (kcalOutside ? (
                <span className="flex items-start gap-2 rounded-lg bg-surface-2 px-3 py-2 text-foreground">
                  <TriangleAlert
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-highlight"
                  />
                  <span>
                    Kcal ligger utanför det vanliga för måltiden.{" "}
                    {MEAL_LABELS[meal]} ligger oftast på{" "}
                    {kcalSpanText(kcalSpan)}. Du kan spara ändå.
                  </span>
                </span>
              ) : (
                <span className="text-muted-foreground">
                  {`${MEAL_LABELS[meal]} ligger oftast på ${kcalSpanText(kcalSpan)}.`}
                </span>
              ))}
          </p>
        </section>

        {!editing && (
          <Field orientation="horizontal" className="items-start gap-3">
            <Checkbox
              id={publishedId}
              checked={published}
              onCheckedChange={setPublished}
              className="mt-0.5 size-5"
            />
            <FieldContent>
              <FieldLabel htmlFor={publishedId} className="text-sm font-medium">
                Publicera direkt
              </FieldLabel>
              <FieldDescription className="text-sm">
                Annars syns receptet bara i admin tills du publicerar det.
              </FieldDescription>
            </FieldContent>
          </Field>
        )}

        <SubmitButton
          pending={pending}
          // Vänta på bilden – annars sparas receptet utan den.
          disabled={pending || uploading}
          pendingText="Sparar …"
          className="sm:w-auto sm:self-start sm:px-8"
        >
          {editing ? "Spara receptet" : "Skapa receptet"}
        </SubmitButton>
      </form>

      <IngredientPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        ingredients={options}
        usedIds={usedIds}
        onSelect={selectIngredient}
        onCreate={setNewIngredientName}
      />

      {/* Monteras när den öppnas, så att formuläret börjar om varje gång. */}
      {newIngredientName !== null && (
        <IngredientFormDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setNewIngredientName(null);
            }
          }}
          defaultName={newIngredientName}
          onCreated={(ingredient) => {
            setCreated((current) => [...current, ingredient]);
            selectIngredient(ingredient);
          }}
        />
      )}
    </>
  );
}
