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
      "password",
      "token",
      "accessToken",
      "refreshToken",
      "idToken",
      "accountId",
      "role",
      "banned",
      "banReason",
      "impersonatedBy",
    ]) {
      expect(keys).not.toContain(forbidden);
    }
  });

  it("läser bara vilken tjänst och när ur inloggningssätten (account)", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    expect(findUnique.mock.calls[0][0].select?.accounts).toEqual({
      select: { providerId: true, createdAt: true },
    });
  });

  it("tar med portionsstorleken (GDPR: all användardata ska med)", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    const keys = selectedKeys(findUnique.mock.calls[0][0].select ?? {});
    expect(keys).toContain("portionLevel");
  });

  it("tar med matdagboken (GDPR: all användardata ska med)", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    const keys = selectedKeys(findUnique.mock.calls[0][0].select ?? {});
    expect(keys).toContain("foodDiary");
    expect(keys).toContain("consentedAt");
    expect(keys).toContain("kcalPerBase");
  });

  it("tar med träningsschemat (GDPR: all användardata ska med)", async () => {
    findUnique.mockResolvedValue(null);

    await getAccountExport("anna-id", exportedAt);

    const keys = selectedKeys(findUnique.mock.calls[0][0].select ?? {});
    expect(keys).toContain("trainingPlan");
    expect(keys).toContain("dayTitles");
    expect(keys).toContain("durationSeconds");
  });

  it("ger null när kontot inte finns", async () => {
    findUnique.mockResolvedValue(null);

    expect(await getAccountExport("borta-id", exportedAt)).toBeNull();
  });

  it("gör om egen mängd (Decimal) till text och matdagbokens mängd till tal", async () => {
    findUnique.mockResolvedValue({
      name: "Anna Andersson",
      email: "anna@example.se",
      emailVerified: true,
      createdAt: exportedAt,
      accounts: [],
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
      foodDiary: {
        consentedAt: exportedAt,
        consentVersion: 1,
        kcalGoal: null,
        entries: [
          {
            date: new Date("2026-11-12T00:00:00Z"),
            meal: "frukost",
            name: "Havregrynsgröt",
            source: "menu",
            amount: { toNumber: () => 0.5 },
            unit: "portion",
            kcalPerBase: 350,
            proteinPerBase: 12,
            carbsPerBase: 55,
            fatPerBase: 8,
            createdAt: exportedAt,
          },
        ],
      },
    } as never);

    const result = await getAccountExport("anna-id", exportedAt);

    expect(result?.inkopslistansVal[0].egenMangd).toBe("2.5");
    expect(result?.inkopslistansVal[0].mangdNarDenBockadesAv).toBe("2");
    expect(result?.matdagbok?.poster[0].mangd).toBe(0.5);
    expect(result?.matdagbok?.poster[0].kcalCa).toBe(175);
  });
});
