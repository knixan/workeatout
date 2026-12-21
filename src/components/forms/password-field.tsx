"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { TextField } from "@/components/forms/text-field";

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  "type" | "endAdornment"
>;

/**
 * Lösenordsfält med ett öga: tryck för att se det du skriver, tryck igen för
 * att dölja det. Dolt från början. Knappen är 44 × 44 px för tummen.
 */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      // Ingen rättstavning eller versal först när lösenordet syns som text.
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Dölj lösenordet" : "Visa lösenordet"}
          aria-pressed={visible}
          className="flex size-11 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          {visible ? (
            <EyeOff aria-hidden className="size-5" />
          ) : (
            <Eye aria-hidden className="size-5" />
          )}
        </button>
      }
    />
  );
}
