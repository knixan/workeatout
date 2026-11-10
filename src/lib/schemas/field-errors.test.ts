import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  firstFieldErrors,
  listError,
  listItemErrors,
} from "@/lib/schemas/field-errors";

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

const listSchema = z.object({
  rader: z
    .array(z.object({ id: z.string().min(1, "Välj"), antal: z.number() }))
    .min(1, "Lägg till minst en rad"),
});

describe("listItemErrors", () => {
  it("ger första felet per rad och fält", () => {
    const result = listSchema.safeParse({
      rader: [
        { id: "a", antal: 1 },
        { id: "", antal: "två" },
      ],
    });
    expect(listItemErrors(result.error!, "rader")).toEqual({
      1: { id: "Välj", antal: expect.any(String) },
    });
  });

  it("tar inte med fel för hela listan", () => {
    const result = listSchema.safeParse({ rader: [] });
    expect(listItemErrors(result.error!, "rader")).toEqual({});
  });
});

describe("listError", () => {
  it("ger felet för hela listan", () => {
    const result = listSchema.safeParse({ rader: [] });
    expect(listError(result.error!, "rader")).toBe("Lägg till minst en rad");
  });

  it("ger undefined när bara en rad har fel", () => {
    const result = listSchema.safeParse({ rader: [{ id: "", antal: 1 }] });
    expect(listError(result.error!, "rader")).toBeUndefined();
  });
});
