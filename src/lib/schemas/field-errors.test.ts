import { describe, expect, it } from "vitest";
import { z } from "zod";

import { firstFieldErrors } from "@/lib/schemas/field-errors";

const schema = z.object({
  namn: z.string().min(1, "Skriv ditt namn").min(3, "Minst 3 tecken"),
  epost: z.email("Skriv en giltig e-postadress"),
});

describe("firstFieldErrors", () => {
  it("ger första felet för varje fält", () => {
    const result = schema.safeParse({ namn: "", epost: "fel" });
    expect(result.success).toBe(false);
    expect(firstFieldErrors(result.error!)).toEqual({
      namn: "Skriv ditt namn",
      epost: "Skriv en giltig e-postadress",
    });
  });

  it("tar bara med fälten som har fel", () => {
    const result = schema.safeParse({ namn: "Anna", epost: "fel" });
    expect(firstFieldErrors(result.error!)).toEqual({
      epost: "Skriv en giltig e-postadress",
    });
  });
});
