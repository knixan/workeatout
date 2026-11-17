import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

// Servicen pratar med databasen. Här byts Prisma ut, så att testet ser exakt
// vilka frågor som ställs: att varje fråga är begränsad till den inloggade
// användaren och att inget skrivs utan samtycke.
vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    foodDiary: { findFirst: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn() },
    mealPlanEntry: { findFirst: vi.fn(), findMany: vi.fn() },
    food: { findUnique: vi.fn() },
    foodProduct: { findUnique: vi.fn() },
    foodLogEntry: {
      create: vi.fn(),
      createManyAndReturn: vi.fn(),
      findFirst: vi.fn(),
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

const { prisma } = await import("@/lib/prisma");
const foodLog = await import("@/lib/services/food-log");

const diary = vi.mocked(prisma.foodDiary);
const menu = vi.mocked(prisma.mealPlanEntry);
const entries = vi.mocked(prisma.foodLogEntry);
const food = vi.mocked(prisma.food);

/** En rad i menyn som Prisma ger den (ett recept utan skalbara ingredienser). */
function menuRow(portionLevel: "standard" | "storre" = "standard") {
  return {
    slot: "lunch_sas",
    mealPlan: { portionLevel },
    recipe: {
      id: "recept-1",
      title: "Kycklinggryta",
      kcal: 500,
      protein: 40,
      carbs: 50,
      fat: 15,
      ingredients: [
        { ingredient: { portionRole: "kolhydrat" } },
        { ingredient: { portionRole: "protein" } },
      ],
    },
  };
}

beforeAll(() => {
  vi.useFakeTimers({ now: new Date("2026-11-17T10:00:00Z") });
});

afterAll(() => {
  vi.useRealTimers();
});

beforeEach(() => {
  vi.resetAllMocks();
  diary.findFirst.mockResolvedValue({ id: "dagbok-anna" } as never);
  entries.create.mockResolvedValue({ id: "post-1" } as never);
});

describe("logMenuEntry", () => {
  const input = { entryId: "rad-1", date: "2026-11-17", portions: 2 };

  it("hittar menyns rad bara i användarens egen meny", async () => {
    menu.findFirst.mockResolvedValue(menuRow() as never);

    await foodLog.logMenuEntry("anna", input);

    expect(menu.findFirst.mock.calls[0][0]?.where).toEqual({
      id: "rad-1",
      mealPlan: { userId: "anna" },
    });
  });

  it("kan inte logga från någon annans meny – raden finns inte för användaren", async () => {
    menu.findFirst.mockResolvedValue(null);

    const result = await foodLog.logMenuEntry("anna", {
      ...input,
      entryId: "bertils-rad",
    });

    expect(result).toEqual({ ok: false, error: "menuEntryNotFound" });
    expect(entries.create).not.toHaveBeenCalled();
  });

  it("sparar receptets värden per portion och antalet portioner", async () => {
    menu.findFirst.mockResolvedValue(menuRow() as never);

    const result = await foodLog.logMenuEntry("anna", input);

    expect(result).toEqual({ ok: true, data: ["post-1"] });
    expect(entries.create.mock.calls[0][0].data).toMatchObject({
      diaryId: "dagbok-anna",
      date: new Date("2026-11-17T00:00:00Z"),
      // Såsen till lunchen loggas på lunchen.
      meal: "lunch",
      name: "Kycklinggryta",
      source: "menu",
      amount: 2,
      unit: "portion",
      kcalPerBase: 500,
      proteinPerBase: 40,
      carbsPerBase: 50,
      fatPerBase: 15,
      recipeId: "recept-1",
    });
  });

  it("räknar om receptet efter menyns portionsstorlek", async () => {
    menu.findFirst.mockResolvedValue(menuRow("storre") as never);

    await foodLog.logMenuEntry("anna", input);

    const data = entries.create.mock.calls[0][0].data;
    expect(data.kcalPerBase).toBeGreaterThan(500);
    expect(data.carbsPerBase).toBeGreaterThan(50);
    expect(data.fatPerBase).toBe(15);
  });

  it("skriver ingenting utan samtycke", async () => {
    diary.findFirst.mockResolvedValue(null);

    const result = await foodLog.logMenuEntry("anna", input);

    expect(result).toEqual({ ok: false, error: "noConsent" });
    expect(diary.findFirst.mock.calls[0][0]?.where).toEqual({
      userId: "anna",
      consentVersion: 1,
    });
    expect(menu.findFirst).not.toHaveBeenCalled();
    expect(entries.create).not.toHaveBeenCalled();
  });

  it("stoppar datum i framtiden", async () => {
    const result = await foodLog.logMenuEntry("anna", {
      ...input,
      date: "2026-11-20",
    });

    expect(result).toEqual({ ok: false, error: "dateOutOfRange" });
    expect(entries.create).not.toHaveBeenCalled();
  });
});

describe("logMenuDay", () => {
  it("loggar dagens alla måltider ur användarens egen meny, en portion var", async () => {
    menu.findMany.mockResolvedValue([menuRow(), menuRow()] as never);
    entries.createManyAndReturn.mockResolvedValue([
      { id: "a" },
      { id: "b" },
    ] as never);

    const result = await foodLog.logMenuDay("anna", {
      day: 2,
      date: "2026-11-16",
    });

    expect(menu.findMany.mock.calls[0][0]?.where).toEqual({
      day: 2,
      mealPlan: { userId: "anna" },
    });
    const rows = entries.createManyAndReturn.mock.calls[0][0]?.data;
    expect(Array.isArray(rows) && rows.every((row) => row.amount === 1)).toBe(
      true,
    );
    expect(result).toEqual({ ok: true, data: ["a", "b"] });
  });

  it("säger till när dagen är tom", async () => {
    menu.findMany.mockResolvedValue([]);

    const result = await foodLog.logMenuDay("anna", {
      day: 3,
      date: "2026-11-17",
    });

    expect(result).toEqual({ ok: false, error: "menuDayEmpty" });
  });
});

describe("logFood", () => {
  it("läser näringsvärdena ur livsmedelsdatabasen, inte från klienten", async () => {
    food.findUnique.mockResolvedValue({
      id: 123,
      name: "Banan",
      kcal: 89,
      protein: 1.1,
      carbs: 20,
      fat: 0.3,
    } as never);

    await foodLog.logFood("anna", {
      foodId: 123,
      date: "2026-11-17",
      meal: "mellanmal",
      grams: 120,
    });

    expect(entries.create.mock.calls[0][0].data).toMatchObject({
      name: "Banan",
      source: "food",
      amount: 120,
      unit: "g",
      kcalPerBase: 89,
      foodId: 123,
    });
  });

  it("säger till när livsmedlet inte finns", async () => {
    food.findUnique.mockResolvedValue(null);

    const result = await foodLog.logFood("anna", {
      foodId: 999,
      date: "2026-11-17",
      meal: "lunch",
      grams: 100,
    });

    expect(result).toEqual({ ok: false, error: "foodNotFound" });
  });
});

describe("ändra och ta bort", () => {
  it("ändrar bara användarens egna poster, och bara med samtycke", async () => {
    entries.findFirst.mockResolvedValue({ unit: "g" } as never);
    entries.updateMany.mockResolvedValue({ count: 1 });

    await foodLog.updateEntryAmount("anna", { entryId: "post-1", amount: 150 });

    expect(entries.findFirst.mock.calls[0][0]?.where).toEqual({
      id: "post-1",
      diary: { userId: "anna", consentVersion: 1 },
    });
    expect(entries.updateMany.mock.calls[0][0].where).toEqual({
      id: "post-1",
      diary: { userId: "anna" },
    });
  });

  it("stoppar för många portioner", async () => {
    entries.findFirst.mockResolvedValue({ unit: "portion" } as never);

    const result = await foodLog.updateEntryAmount("anna", {
      entryId: "post-1",
      amount: 150,
    });

    expect(result).toEqual({ ok: false, error: "wrongUnitAmount" });
    expect(entries.updateMany).not.toHaveBeenCalled();
  });

  it("tar bara bort användarens egna poster", async () => {
    entries.deleteMany.mockResolvedValue({ count: 0 });

    const result = await foodLog.deleteEntries("anna", ["bertils-post"]);

    expect(entries.deleteMany.mock.calls[0][0]?.where).toEqual({
      id: { in: ["bertils-post"] },
      diary: { userId: "anna" },
    });
    expect(result).toEqual({ ok: false, error: "entryNotFound" });
  });
});

describe("samtycke", () => {
  it("att ta tillbaka samtycket raderar användarens matdagbok (och loggen med den)", async () => {
    diary.deleteMany.mockResolvedValue({ count: 1 });

    await foodLog.withdrawConsent("anna");

    expect(diary.deleteMany).toHaveBeenCalledWith({
      where: { userId: "anna" },
    });
  });

  it("dagsmålet sparas bara med aktuellt samtycke", async () => {
    diary.updateMany.mockResolvedValue({ count: 0 });

    const result = await foodLog.setKcalGoal("anna", 1800);

    expect(diary.updateMany.mock.calls[0][0].where).toEqual({
      userId: "anna",
      consentVersion: 1,
    });
    expect(result).toEqual({ ok: false, error: "noConsent" });
  });
});
