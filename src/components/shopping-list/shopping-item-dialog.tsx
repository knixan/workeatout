"use client";

import { X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  formatShoppingAmount,
  isItemAtHome,
  itemAmountLabel,
  sourceLabel,
  type ShoppingItem,
} from "@/lib/rules/shopping-list";
import { UNIT_LABELS, Unit } from "@/lib/schemas/ingredient";
import { setItemAmountSchema } from "@/lib/schemas/shopping-list";

type ShoppingItemDialogProps = {
  /** Raden som visas. Ligger kvar medan dialogen stängs (animationen). */
  item: ShoppingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAtHomeChange: (atHome: boolean) => void;
  /** Null = tillbaka till mängden ur menyn. */
  onAmountChange: (amount: string | null) => void;
};

/**
 * Detaljer för en vara: vilka recept den kommer från, **Har hemma** och egen
 * mängd. I mobilen ett ark underifrån, på större skärm centrerad.
 */
export function ShoppingItemDialog({
  item,
  open,
  onOpenChange,
  onAtHomeChange,
  onAmountChange,
}: ShoppingItemDialogProps) {
  return (
    <Dialog open={open && item !== null} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90dvh] gap-0 overflow-y-auto p-0 text-sm max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none sm:max-w-md max-sm:data-open:slide-in-from-bottom-10"
      >
        {item && (
          <>
            <div className="flex items-start justify-between gap-2 border-b border-divider py-2 pr-2 pl-4">
              <div className="py-2">
                <DialogTitle className="font-heading text-xl leading-snug font-semibold first-letter:uppercase">
                  {item.name}
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground tabular-nums">
                  {itemAmountLabel(item)}
                </DialogDescription>
              </div>
              <DialogClose
                render={
                  <Button variant="ghost" size="icon-lg" className="size-11" />
                }
              >
                <X aria-hidden className="size-5" />
                <span className="sr-only">Stäng</span>
              </DialogClose>
            </div>

            <div className="flex flex-col gap-6 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <section>
                <h3 className="font-heading text-base font-semibold">
                  Från recepten
                </h3>
                <ul className="mt-1 text-base">
                  {item.sources.map((source) => (
                    <li key={source.recipeId} className="py-1">
                      {sourceLabel(source)}
                    </li>
                  ))}
                </ul>
              </section>

              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-medium">
                <Checkbox
                  checked={isItemAtHome(item)}
                  onCheckedChange={(checked) => onAtHomeChange(checked)}
                  className="size-6 rounded-md"
                />
                Har hemma
              </label>

              {item.unit !== Unit.efter_smak && (
                // key: formuläret börjar om när en annan vara öppnas.
                <AmountForm
                  key={item.ingredientId}
                  item={item}
                  onSave={onAmountChange}
                />
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** "1.5" → "1,5" i fältet. */
function toInputValue(amount: string | null): string {
  return amount === null ? "" : amount.replace(".", ",");
}

type AmountFormProps = {
  item: ShoppingItem;
  onSave: (amount: string | null) => void;
};

/**
 * Egen mängd, t.ex. om man bara behöver köpa lite. Samma schema som på
 * servern – servern kontrollerar ändå igen.
 */
function AmountForm({ item, onSave }: AmountFormProps) {
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState(toInputValue(item.customAmount));
  const [error, setError] = useState<string | null>(null);
  const unit = UNIT_LABELS[item.unit];
  const fromMenu = formatShoppingAmount(item.computedAmount, item.unit);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = setItemAmountSchema.shape.amount.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    onSave(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-base font-medium">
        Egen mängd ({unit})
      </label>
      <p className="text-sm text-muted-foreground">
        Ur menyn: {fromMenu}. Lämna tomt för att använda den.
      </p>
      <div className="flex gap-2">
        <Input
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          placeholder={toInputValue(item.computedAmount)}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-invalid={error !== null || undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-11 flex-1 text-base md:text-base"
        />
        <Button
          type="submit"
          className="h-11 px-4 text-sm hover:bg-primary-hover"
        >
          Spara
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {item.customAmount !== null && (
        <Button
          type="button"
          variant="outline"
          className="h-11 self-start px-4 text-sm"
          onClick={() => {
            setValue("");
            setError(null);
            onSave(null);
          }}
        >
          Använd mängden ur menyn
        </Button>
      )}
    </form>
  );
}
