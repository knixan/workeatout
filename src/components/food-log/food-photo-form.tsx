"use client";

import { Camera, ImageUp, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import {
  DiaryDateField,
  DiaryMealField,
} from "@/components/food-log/log-target-fields";
import { notifyLogged } from "@/components/food-log/notify-logged";
import { resizeImage } from "@/components/food-log/resize-image";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { estimateFoodPhoto, logAiFoods } from "@/lib/actions/food-log";
import { notifyError, notifyResult } from "@/lib/notify";
import { diaryPath } from "@/lib/routes";
import {
  FOOD_PHOTO_CONFIDENCE_LABELS,
  type FoodPhotoConfidence,
  type FoodPhotoItem,
} from "@/lib/rules/food-photo";
import { formatKcal } from "@/lib/rules/food-log";
import { logAiFoodsSchema, type DiaryMeal } from "@/lib/schemas/food-log";
import {
  FOOD_PHOTO_DESCRIPTION_MAX,
  foodPhotoDescriptionSchema,
  GEMINI_ERRORS,
} from "@/lib/schemas/gemini";
import { cn } from "@/lib/utils";

type FoodPhotoFormProps = {
  date: string;
  today: string;
  meal: DiaryMeal;
};

/** En rad i förslaget, som text i fälten. Värdena gäller hela mängden. */
type Row = {
  key: number;
  include: boolean;
  name: string;
  grams: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
};

const NUMBER_FIELDS = ["kcal", "protein", "carbs", "fat"] as const;

const toInput = (value: number) => String(value).replace(".", ",");
const toNumber = (value: string) => Number(value.replace(",", ".").trim());

function toRow(item: FoodPhotoItem, key: number): Row {
  return {
    key,
    include: true,
    name: item.name,
    grams: toInput(item.grams),
    kcal: toInput(item.kcal),
    protein: toInput(item.protein),
    carbs: toInput(item.carbs),
    fat: toInput(item.fat),
  };
}

/** Byter man gram följer kcal och makro med, i samma proportion. */
function withGrams(row: Row, grams: string): Row {
  const before = toNumber(row.grams);
  const after = toNumber(grams);
  if (!(before > 0) || !(after > 0)) {
    return { ...row, grams };
  }
  const factor = after / before;
  const scaled = { ...row, grams };
  for (const field of NUMBER_FIELDS) {
    const value = toNumber(row[field]);
    if (Number.isFinite(value)) {
      const rounded =
        field === "kcal"
          ? Math.round(value * factor)
          : Math.round(value * factor * 10) / 10;
      scaled[field] = toInput(rounded);
    }
  }
  return scaled;
}

/**
 * Foto i matdagboken (#61): beskrivning och bild → förslag från AI → rader
 * som användaren granskar, ändrar och loggar. Bilden förminskas här i
 * telefonen innan den skickas, och sparas inte.
 */
export function FoodPhotoForm({ date, today, meal }: FoodPhotoFormProps) {
  const router = useRouter();
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState("");
  const [descriptionError, setDescriptionError] = useState<string>();
  const [image, setImage] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [confidence, setConfidence] = useState<FoodPhotoConfidence | null>(
    null,
  );
  const [target, setTarget] = useState({ meal, date });
  const [logError, setLogError] = useState<string>();
  const [preparing, setPreparing] = useState(false);
  const [estimating, startEstimate] = useTransition();
  const [logging, startLog] = useTransition();

  // Förhandsbilden är en blob-URL – släpp den när den byts ut.
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setPreparing(true);
    const resized = await resizeImage(file);
    setPreparing(false);
    if (!resized) {
      notifyError(GEMINI_ERRORS.badImage);
      return;
    }
    setImage(resized);
    setPreview(URL.createObjectURL(resized));
    setRows(null);
    setConfidence(null);
  }

  function handleEstimate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = foodPhotoDescriptionSchema.safeParse(description);
    if (!parsed.success) {
      setDescriptionError(parsed.error.issues[0].message);
      return;
    }
    setDescriptionError(undefined);
    if (!image) {
      notifyError("Ta en bild eller välj en först");
      return;
    }
    const formData = new FormData();
    formData.set("description", parsed.data);
    formData.set("image", image, "foto.jpg");
    startEstimate(async () => {
      const result = await estimateFoodPhoto(formData);
      notifyResult(result);
      if (result.ok) {
        setRows(result.data.estimate.items.map(toRow));
        setConfidence(result.data.estimate.confidence);
      }
    });
  }

  function updateRow(key: number, change: (row: Row) => Row) {
    setRows(
      (current) =>
        current?.map((row) => (row.key === key ? change(row) : row)) ?? null,
    );
  }

  function handleLog() {
    const included = (rows ?? []).filter((row) => row.include);
    const parsed = logAiFoodsSchema.safeParse({
      ...target,
      rows: included.map(({ name, grams, kcal, protein, carbs, fat }) => ({
        name,
        grams,
        kcal,
        protein,
        carbs,
        fat,
      })),
    });
    if (!parsed.success) {
      setLogError(parsed.error.issues[0].message);
      return;
    }
    setLogError(undefined);
    startLog(async () => {
      const result = await logAiFoods(parsed.data);
      notifyLogged(result);
      if (result.ok) {
        router.push(diaryPath(parsed.data.date, today));
      }
    });
  }

  const totalKcal = (rows ?? [])
    .filter((row) => row.include)
    .reduce((sum, row) => {
      const kcal = toNumber(row.kcal);
      return Number.isFinite(kcal) ? sum + kcal : sum;
    }, 0);

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleEstimate}
        noValidate
        className="flex flex-col gap-4"
      >
        <TextField
          name="description"
          label="Vad är det för mat?"
          placeholder="T.ex. lax, kokt potatis och sallad"
          autoComplete="off"
          maxLength={FOOD_PHOTO_DESCRIPTION_MAX}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          error={descriptionError}
        />

        <div className="flex flex-col gap-2">
          {/* Två fält: med capture öppnar telefonen kameran direkt, men då går
              galleriet inte att välja. Utan capture visar nyare Android bara
              galleriet. */}
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
          <input
            ref={galleryInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob-URL från kameran, inte en bild som Next kan optimera
            <img
              src={preview}
              alt="Bilden du valt"
              className="aspect-4/3 w-full rounded-lg object-cover"
            />
          ) : null}
          {/* Datorer bryr sig inte om capture, så kameraknappen visas bara på
              pekskärm (telefon och surfplatta). */}
          <div className="grid gap-2 pointer-coarse:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              disabled={preparing || estimating}
              className="hidden h-11 w-full gap-2 text-sm font-semibold pointer-coarse:inline-flex"
              onClick={() => cameraInput.current?.click()}
            >
              <Camera aria-hidden className="size-4" />
              Ta foto
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={preparing || estimating}
              className="h-11 w-full gap-2 text-sm font-semibold"
              onClick={() => galleryInput.current?.click()}
            >
              <ImageUp aria-hidden className="size-4" />
              Välj bild
            </Button>
          </div>
          {preparing && (
            <p role="status" className="text-sm text-muted-foreground">
              Förbereder bilden …
            </p>
          )}
        </div>

        <SubmitButton pending={estimating} pendingText="AI tittar på bilden …">
          <Sparkles aria-hidden className="size-4" />
          Uppskatta
        </SubmitButton>
        <p className="text-xs text-muted-foreground">
          Bilden och beskrivningen skickas till Google (Gemini) med din egen
          nyckel. Vi sparar inte bilden.
        </p>
      </form>

      {rows && (
        <section
          aria-labelledby="forslag-rubrik"
          className="flex flex-col gap-4 border-t border-divider pt-5"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="forslag-rubrik"
              className="font-heading text-lg font-semibold"
            >
              Förslag från AI
            </h2>
            <p className="text-sm text-muted-foreground">
              {confidence && `${FOOD_PHOTO_CONFIDENCE_LABELS[confidence]}. `}
              Grov uppskattning: kontrollera och ändra innan du loggar.
            </p>
          </div>

          {rows.length === 0 ? (
            <p className="text-sm">
              AI hittade ingen mat i bilden. Prova en tydligare bild, eller
              skriv in maten själv.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {rows.map((row) => (
                <PhotoRow
                  key={row.key}
                  row={row}
                  onChange={(change) => updateRow(row.key, change)}
                />
              ))}
            </ul>
          )}

          {rows.length > 0 && (
            <>
              <p className="text-sm tabular-nums" aria-live="polite">
                Totalt{" "}
                <span className="font-medium">{formatKcal(totalKcal)}</span>
              </p>
              <DiaryMealField
                value={target.meal}
                onChange={(value) =>
                  setTarget((current) => ({ ...current, meal: value }))
                }
              />
              <DiaryDateField
                value={target.date}
                today={today}
                onChange={(value) =>
                  setTarget((current) => ({ ...current, date: value }))
                }
              />
              {logError && (
                <p role="alert" className="text-sm text-destructive">
                  {logError}
                </p>
              )}
              <Button
                type="button"
                disabled={logging}
                aria-busy={logging || undefined}
                className="h-11 w-full text-base font-semibold"
                onClick={handleLog}
              >
                {logging ? "Loggar …" : "Logga"}
              </Button>
            </>
          )}
        </section>
      )}
    </div>
  );
}

type PhotoRowProps = {
  row: Row;
  onChange: (change: (row: Row) => Row) => void;
};

/** En rad i förslaget: kryssruta, namn, gram, kcal och makro. */
function PhotoRow({ row, onChange }: PhotoRowProps) {
  const checkboxId = useId();
  const set =
    (field: keyof Row) => (event: React.ChangeEvent<HTMLInputElement>) =>
      onChange((current) => ({ ...current, [field]: event.target.value }));

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-lg border p-3",
        row.include ? "border-border-strong" : "border-border opacity-70",
      )}
    >
      <div className="flex items-center gap-3">
        <Checkbox
          id={checkboxId}
          checked={row.include}
          onCheckedChange={(value) =>
            onChange((current) => ({ ...current, include: value }))
          }
          className="size-6 rounded-md"
        />
        <label htmlFor={checkboxId} className="text-sm font-medium">
          {row.include ? "Loggas" : "Loggas inte"}
        </label>
      </div>
      <TextField
        name="name"
        label="Livsmedel"
        autoComplete="off"
        value={row.name}
        onChange={set("name")}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          name="grams"
          label="Gram"
          inputMode="decimal"
          autoComplete="off"
          value={row.grams}
          onChange={(event) =>
            onChange((current) => withGrams(current, event.target.value))
          }
        />
        <TextField
          name="kcal"
          label="Kcal"
          inputMode="decimal"
          autoComplete="off"
          value={row.kcal}
          onChange={set("kcal")}
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <TextField
          name="protein"
          label="Protein"
          inputMode="decimal"
          autoComplete="off"
          value={row.protein}
          onChange={set("protein")}
        />
        <TextField
          name="carbs"
          label="Kolhydr."
          inputMode="decimal"
          autoComplete="off"
          value={row.carbs}
          onChange={set("carbs")}
        />
        <TextField
          name="fat"
          label="Fett"
          inputMode="decimal"
          autoComplete="off"
          value={row.fat}
          onChange={set("fat")}
        />
      </div>
    </li>
  );
}
