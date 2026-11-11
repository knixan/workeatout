import { describe, expect, it } from "vitest";

import { trainingForForm } from "@/lib/routes";
import {
  TRAINING_DAY_OPTIONS,
  TRAINING_FORM_IDS,
  parseTrainingSelection,
} from "@/lib/schemas/training";
import {
  TRAINING_PROGRAMS,
  TRAINING_WEEK_RHYTHMS,
  findTrainingProgram,
} from "@/lib/schemas/training-programs";

describe("parseTrainingSelection", () => {
  it("läser form och dagar från adressen", () => {
    expect(
      parseTrainingSelection({ form: "muskler-former", dagar: "4" }),
    ).toEqual({ form: "muskler-former", daysPerWeek: 4 });
  });

  it("ger första formen och 3 dagar när inget är valt", () => {
    expect(parseTrainingSelection({})).toEqual({
      form: "styrka-puls",
      daysPerWeek: 3,
    });
  });

  it("behåller formen när bara dagarna saknas (länken från startsidan)", () => {
    expect(parseTrainingSelection({ form: "muskler-kondition" })).toEqual({
      form: "muskler-kondition",
      daysPerWeek: 3,
    });
  });

  it("ignorerar okänd form och antal dagar som saknar program", () => {
    expect(parseTrainingSelection({ form: "yoga", dagar: "7" })).toEqual({
      form: "styrka-puls",
      daysPerWeek: 3,
    });
    expect(parseTrainingSelection({ dagar: "fyra" }).daysPerWeek).toBe(3);
    expect(parseTrainingSelection({ dagar: "4.5" }).daysPerWeek).toBe(3);
  });

  it("ignorerar en parameter som förekommer flera gånger", () => {
    expect(
      parseTrainingSelection({ form: ["muskler-former", "styrka-puls"] }).form,
    ).toBe("styrka-puls");
  });
});

describe("trainingForForm", () => {
  it("länkar till en träningsform", () => {
    expect(trainingForForm("styrka-puls")).toBe("/traning?form=styrka-puls");
  });

  it("tar med antal dagar när de är valda", () => {
    expect(trainingForForm("muskler-former", 5)).toBe(
      "/traning?form=muskler-former&dagar=5",
    );
  });

  it("ger en adress som tolkas tillbaka till samma val", () => {
    const params = new URLSearchParams(
      trainingForForm("muskler-kondition", 4).split("?")[1],
    );
    expect(parseTrainingSelection(Object.fromEntries(params))).toEqual({
      form: "muskler-kondition",
      daysPerWeek: 4,
    });
  });
});

describe("träningsprogrammen från v1", () => {
  it("har ett program för varje form och antal dagar", () => {
    expect(TRAINING_PROGRAMS).toHaveLength(
      TRAINING_FORM_IDS.length * TRAINING_DAY_OPTIONS.length,
    );
    for (const form of TRAINING_FORM_IDS) {
      for (const days of TRAINING_DAY_OPTIONS) {
        const program = findTrainingProgram(form, days);
        expect(program, `${form} ${days} dagar`).toBeDefined();
        // Lika många pass som dagar i veckan.
        expect(program?.days).toHaveLength(days);
      }
    }
  });

  it("har unika id:n och unika pass inom ett program (används som key)", () => {
    const ids = TRAINING_PROGRAMS.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const program of TRAINING_PROGRAMS) {
      const titles = program.days.map(({ title }) => title);
      expect(new Set(titles).size, program.id).toBe(titles.length);
      for (const day of program.days) {
        const names = day.exercises.map(({ name }) => name);
        expect(new Set(names).size, `${program.id}: ${day.title}`).toBe(
          names.length,
        );
      }
    }
  });

  it("har en veckorytm för varje antal dagar", () => {
    for (const days of TRAINING_DAY_OPTIONS) {
      expect(TRAINING_WEEK_RHYTHMS[days]).toBeTruthy();
    }
  });
});
