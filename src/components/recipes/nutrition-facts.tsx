type NutritionFactsProps = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** Näringsvärden per portion. Alltid "ca" – det är uppskattningar. */
export function NutritionFacts({
  kcal,
  protein,
  carbs,
  fat,
}: NutritionFactsProps) {
  const macros = [
    { label: "Protein", value: protein },
    { label: "Kolhydrater", value: carbs },
    { label: "Fett", value: fat },
  ];

  return (
    <div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="col-span-3 flex flex-col-reverse rounded-lg bg-background px-2 py-3">
          <dt className="text-xs text-muted-foreground">
            Kalorier per portion
          </dt>
          <dd className="font-heading text-xl font-semibold text-highlight">
            ca {kcal} kcal
          </dd>
        </div>
        {macros.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col-reverse rounded-lg bg-background px-1 py-2"
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-heading text-sm font-semibold text-secondary">
              ca {value} g
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        Näringsvärdena är ungefärliga och beror på märke och tillagning.
      </p>
    </div>
  );
}
