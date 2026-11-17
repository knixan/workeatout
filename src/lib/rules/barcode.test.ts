import { describe, expect, it } from "vitest";

import { isValidBarcode, normalizeBarcode } from "@/lib/rules/barcode";

describe("normalizeBarcode", () => {
  it("tar bort mellanslag och bindestreck", () => {
    expect(normalizeBarcode(" 73 1086-500470 3 ")).toBe("7310865004703");
  });
});

describe("isValidBarcode", () => {
  it("godtar EAN-13, EAN-8, UPC-A och GTIN-14 med rätt kontrollsiffra", () => {
    expect(isValidBarcode("7310865004703")).toBe(true); // EAN-13
    expect(isValidBarcode("73513537")).toBe(true); // EAN-8
    expect(isValidBarcode("036000291452")).toBe(true); // UPC-A
    expect(isValidBarcode("17310865004700")).toBe(true); // GTIN-14
  });

  it("stoppar fel kontrollsiffra – en felskriven siffra", () => {
    expect(isValidBarcode("7310865004704")).toBe(false);
    expect(isValidBarcode("7310865005703")).toBe(false);
  });

  it("stoppar fel längd och annat än siffror", () => {
    expect(isValidBarcode("1234567")).toBe(false);
    expect(isValidBarcode("12345678901")).toBe(false);
    expect(isValidBarcode("731086500470a")).toBe(false);
    expect(isValidBarcode("")).toBe(false);
  });
});
