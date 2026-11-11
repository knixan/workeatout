import { describe, expect, it } from "vitest";

import {
  setItemAmountSchema,
  setItemAtHomeSchema,
  setItemPickedSchema,
} from "@/lib/schemas/shopping-list";

describe("setItemPickedSchema", () => {
  it("godtar en rad och ett ja/nej", () => {
    expect(
      setItemPickedSchema.parse({ ingredientId: "havregryn", picked: true }),
    ).toEqual({ ingredientId: "havregryn", picked: true });
  });

  it("kräver ett riktigt ja/nej, inte en sträng", () => {
    expect(
      setItemPickedSchema.safeParse({ ingredientId: "a", picked: "true" })
        .success,
    ).toBe(false);
  });

  it("kräver en rad", () => {
    expect(
      setItemAtHomeSchema.safeParse({ ingredientId: "", atHome: true }).success,
    ).toBe(false);
  });
});

describe("setItemAmountSchema", () => {
  it("gör om decimalkomma till punkt", () => {
    expect(
      setItemAmountSchema.parse({ ingredientId: "a", amount: "1,5" }).amount,
    ).toBe("1.5");
  });

  it("tolkar ett tomt fält som den beräknade mängden", () => {
    expect(
      setItemAmountSchema.parse({ ingredientId: "a", amount: " " }).amount,
    ).toBeNull();
    expect(
      setItemAmountSchema.parse({ ingredientId: "a", amount: null }).amount,
    ).toBeNull();
  });

  it("stoppar noll, minus och text", () => {
    for (const amount of ["0", "-1", "mycket", "1,555"]) {
      expect(
        setItemAmountSchema.safeParse({ ingredientId: "a", amount }).success,
        amount,
      ).toBe(false);
    }
  });
});
