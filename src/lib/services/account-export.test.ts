import { beforeEach, describe, expect, it, vi } from "vitest";

// Servicen pratar med databasen. Här byts Prisma ut, så att testet kan se
// exakt vilken fråga som ställs: att den bara hittar den inloggade
// användaren och aldrig läser lösenord, sessionstoken eller roll.
vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: vi.fn() } },
}));

const { prisma } = await import("@/lib/prisma");
const { getAccountExport } = await import("@/lib/services/account-export");

const findUnique = vi.mocked(prisma.user.findUnique);
const exportedAt = new Date("2026-11-12T08:30:00Z");

/** Alla nycklar i select-objektet, på alla nivåer. */
function selectedKeys(select: object): string[] {
  return Object.entries(select).flatMap(([key, value]) =>
    typeof value === "object" && value !== null && "select" in value
      ? [key, ...selectedKeys(value.select as object)]
      : [key],
  );
}

describe("getAccountExport", () => {
  beforeEach(() => {
    findUnique.mockReset();
  });

  it("hittar bara den inloggade användaren", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    expect(findUnique).toHaveBeenCalledTimes(1);
    expect(findUnique.mock.calls[0][0].where).toEqual({ id: "anna-id" });
  });

  it("läser aldrig lösenord, token, roll eller id", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    const keys = selectedKeys(findUnique.mock.calls[0][0].select ?? {});
    for (const forbidden of [
      "id",
      "accounts",
      "password",
      "token",
      "role",
      "banned",
      "banReason",
      "impersonatedBy",
    ]) {
      expect(keys).not.toContain(forbidden);
    }
  });

  it("tar med portionsstorleken (GDPR: all användardata ska med)", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    const keys = selectedKeys(findUnique.mock.calls[0][0].select ?? {});
    expect(keys).toContain("portionLevel");
  });

  it("ger null när kontot inte finns", async () => {
    findUnique.mockResolvedValue(null);

    expect(await getAccountExport("borta-id", exportedAt)).toBeNull();
  });

  it("gör om egen mängd (Decimal) till text", async () => {
    findUnique.mockResolvedValue({
      name: "Anna Andersson",
      email: "anna@example.se",
      emailVerified: true,
      createdAt: exportedAt,
      sessions: [],
      mealPlan: {
        dayCount: 1,
        portionLevel: "standard",
        createdAt: exportedAt,
        updatedAt: exportedAt,
        entries: [],
        itemStates: [
          {
            picked: false,
            atHome: false,
            customAmount: { toString: () => "2.5" },
            doneAmount: { toString: () => "2" },
            ingredient: { name: "mjölk", unit: "dl" },
          },
        ],
      },
    } as never);

    const result = await getAccountExport("anna-id", exportedAt);

    expect(result?.inkopslistansVal[0].egenMangd).toBe("2.5");
    expect(result?.inkopslistansVal[0].mangdNarDenBockadesAv).toBe("2");
  });
});
