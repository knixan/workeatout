import { describe, expect, it } from "vitest";

import {
  addedToWeekMessage,
  buildWeekDays,
  entriesOutsideDays,
  entriesToReplace,
  formatDayList,
  initialAddToWeekChoice,
} from "@/lib/rules/week-plan";

describe("buildWeekDays", () => {
  const entries = [
    { day: 2, slot: "frukost" as const, title: "Kanelgröt" },
    { day: 1, slot: "middag" as const, title: "Kycklingwok" },
  ];

  it("ger alla dagar med alla platser (sex måltider och två såser), även tomma", () => {
    const days = buildWeekDays(entries, 7);
    expect(days.map((day) => day.day)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(days.every((day) => day.slots.length === 8)).toBe(true);
    expect(days[2].slots.every((slot) => slot.entry === null)).toBe(true);
  });

  it("lägger recepten på rätt dag och plats", () => {
    const [mandag, tisdag] = buildWeekDays(entries, 7);
    expect(mandag.slots.find((s) => s.slot === "middag")?.entry?.title).toBe(
      "Kycklingwok",
    );
    expect(tisdag.slots[0]).toEqual({ slot: "frukost", entry: entries[0] });
  });

  it("visar bara menyns dagar", () => {
    const days = buildWeekDays([{ day: 6, slot: "lunch" as const }], 5);
    expect(days).toHaveLength(5);
    expect(days.flatMap((day) => day.slots).every((s) => !s.entry)).toBe(true);
  });
});

describe("formatDayList", () => {
  it("skriver en, två och flera dagar som i en mening", () => {
    expect(formatDayList([2])).toBe("dag 2");
    expect(formatDayList([1, 2])).toBe("dag 1 och 2");
    expect(formatDayList([1, 2, 3])).toBe("dag 1, 2 och 3");
  });

  it("sorterar dagarna", () => {
    expect(formatDayList([5, 1])).toBe("dag 1 och 5");
  });

  it("kastar fel för en dag utanför menyn", () => {
    expect(() => formatDayList([8])).toThrow(RangeError);
  });
});

describe("addedToWeekMessage", () => {
  it("säger dag och måltid", () => {
    expect(addedToWeekMessage([2], "frukost")).toBe(
      "Tillagt på dag 2, frukost",
    );
    expect(addedToWeekMessage([3, 1], "mellanmal_2")).toBe(
      "Tillagt på dag 1 och 3, mellanmål 2",
    );
  });
});

describe("entriesOutsideDays", () => {
  const entries = [
    { day: 7, slot: "lunch" as const },
    { day: 2, slot: "frukost" as const },
    { day: 6, slot: "middag" as const },
  ];

  it("ger recepten på dagarna som försvinner, i dagarnas ordning", () => {
    expect(entriesOutsideDays(entries, 5).map((entry) => entry.day)).toEqual([
      6, 7,
    ]);
  });

  it("ger inget när alla dagar ryms", () => {
    expect(entriesOutsideDays(entries, 7)).toEqual([]);
  });
});

describe("initialAddToWeekChoice", () => {
  it("väljer den första platsen som passar receptet och ingen dag", () => {
    expect(initialAddToWeekChoice("frukost", 7)).toEqual({
      slot: "frukost",
      days: [],
    });
    expect(initialAddToWeekChoice("lunch_middag", 7)).toEqual({
      slot: "lunch",
      days: [],
    });
    expect(initialAddToWeekChoice("mellanmal", 7).slot).toBe("mellanmal_1");
  });

  it("väljer platsen man kom från i veckan", () => {
    expect(
      initialAddToWeekChoice("lunch_middag", 7, { day: 4, slot: "middag" }),
    ).toEqual({ slot: "middag", days: [4] });
  });

  it("struntar i en plats där receptet inte passar", () => {
    expect(
      initialAddToWeekChoice("frukost", 7, { day: 4, slot: "middag" }),
    ).toEqual({ slot: "frukost", days: [] });
  });

  it("struntar i en dag utanför menyn", () => {
    expect(
      initialAddToWeekChoice("frukost", 5, { day: 6, slot: "frukost" }),
    ).toEqual({ slot: "frukost", days: [] });
  });
});

describe("entriesToReplace", () => {
  const entries = [
    { day: 3, slot: "frukost" as const, recipeId: "gröt" },
    { day: 1, slot: "frukost" as const, recipeId: "omelett" },
    { day: 1, slot: "lunch" as const, recipeId: "wok" },
    { day: 2, slot: "frukost" as const, recipeId: "smoothie" },
  ];

  it("ger recepten på de valda dagarnas plats, i veckans ordning", () => {
    expect(
      entriesToReplace(entries, {
        recipeId: "pannkakor",
        slot: "frukost",
        days: [3, 1],
      }).map((entry) => entry.recipeId),
    ).toEqual(["omelett", "gröt"]);
  });

  it("räknar inte samma recept på samma plats", () => {
    expect(
      entriesToReplace(entries, {
        recipeId: "gröt",
        slot: "frukost",
        days: [3],
      }),
    ).toEqual([]);
  });

  it("ger inget när inga dagar är valda", () => {
    expect(
      entriesToReplace(entries, { recipeId: "x", slot: "frukost", days: [] }),
    ).toEqual([]);
  });
});
