import { describe, expect, it } from "vitest";

import {
  accountExportFileName,
  buildAccountExport,
  type AccountExportSource,
} from "@/lib/rules/account-export";

const exportedAt = new Date("2026-11-12T08:30:00Z");

function source(
  overrides: Partial<AccountExportSource> = {},
): AccountExportSource {
  return {
    user: {
      name: "Anna Andersson",
      email: "anna@example.se",
      emailVerified: true,
      createdAt: new Date("2026-10-01T10:00:00Z"),
    },
    accounts: [],
    sessions: [],
    mealPlan: null,
    foodDiary: null,
    geminiCredential: null,
    trainingPlan: null,
    ...overrides,
  };
}

describe("buildAccountExport", () => {
  it("tar med kontot och när filen skapades", () => {
    const result = buildAccountExport(source(), exportedAt);

    expect(result).toEqual({
      tjanst: "Workeatout",
      version: 6,
      exporterad: "2026-11-12T08:30:00.000Z",
      konto: {
        namn: "Anna Andersson",
        epost: "anna@example.se",
        epostBekraftad: true,
        registrerad: "2026-10-01T10:00:00.000Z",
      },
      inloggningssatt: [],
      inloggningar: [],
      veckomeny: null,
      inkopslistansVal: [],
      matdagbok: null,
      geminiNyckel: null,
      traningsschema: null,
    });
  });

  it("tar med inloggningssätten, äldst först, utan hash eller tokens", () => {
    const result = buildAccountExport(
      source({
        accounts: [
          {
            providerId: "google",
            createdAt: new Date("2026-12-01T10:00:00Z"),
          },
          {
            providerId: "credential",
            createdAt: new Date("2026-10-01T10:00:00Z"),
          },
        ],
      }),
      exportedAt,
    );

    expect(result.inloggningssatt).toEqual([
      { satt: "E-post och lösenord", tillagt: "2026-10-01T10:00:00.000Z" },
      { satt: "Google", tillagt: "2026-12-01T10:00:00.000Z" },
    ]);
  });

  it("tar med inloggningarna, äldst först, utan token eller id", () => {
    const newer = {
      createdAt: new Date("2026-11-10T12:00:00Z"),
      updatedAt: new Date("2026-11-11T12:00:00Z"),
      expiresAt: new Date("2026-11-18T12:00:00Z"),
      ipAddress: "203.0.113.7",
      userAgent: "Telefonens webbläsare",
    };
    const older = {
      ...newer,
      createdAt: new Date("2026-11-01T12:00:00Z"),
      ipAddress: null,
      userAgent: null,
    };

    const result = buildAccountExport(
      source({ sessions: [newer, older] }),
      exportedAt,
    );

    expect(result.inloggningar).toEqual([
      {
        inloggad: "2026-11-01T12:00:00.000Z",
        senastAnvand: "2026-11-11T12:00:00.000Z",
        gallerTill: "2026-11-18T12:00:00.000Z",
        ipAdress: null,
        webblasare: null,
      },
      {
        inloggad: "2026-11-10T12:00:00.000Z",
        senastAnvand: "2026-11-11T12:00:00.000Z",
        gallerTill: "2026-11-18T12:00:00.000Z",
        ipAdress: "203.0.113.7",
        webblasare: "Telefonens webbläsare",
      },
    ]);
  });

  it("visar menyns alla dagar och portionsstorleken, med måltiderna i dagens ordning", () => {
    const result = buildAccountExport(
      source({
        mealPlan: {
          dayCount: 2,
          portionLevel: "storre",
          createdAt: new Date("2026-11-02T09:00:00Z"),
          updatedAt: new Date("2026-11-03T09:00:00Z"),
          entries: [
            {
              day: 1,
              slot: "middag",
              recipe: { title: "Kycklinggryta", kcal: 520 },
            },
            {
              day: 1,
              slot: "frukost",
              recipe: { title: "Havregrynsgröt", kcal: 350 },
            },
          ],
          itemStates: [],
        },
      }),
      exportedAt,
    );

    expect(result.veckomeny).toEqual({
      antalDagar: 2,
      portionsstorlek: "Medium",
      skapad: "2026-11-02T09:00:00.000Z",
      andrad: "2026-11-03T09:00:00.000Z",
      dagar: [
        {
          dag: "Dag 1",
          maltider: [
            { maltid: "Frukost", recept: "Havregrynsgröt", kcalCa: 350 },
            { maltid: "Middag", recept: "Kycklinggryta", kcalCa: 520 },
          ],
        },
        { dag: "Dag 2", maltider: [] },
      ],
    });
  });

  it("tar med inköpslistans val i bokstavsordning, med enheten", () => {
    const result = buildAccountExport(
      source({
        mealPlan: {
          dayCount: 1,
          portionLevel: "standard",
          createdAt: exportedAt,
          updatedAt: exportedAt,
          entries: [],
          itemStates: [
            {
              picked: false,
              atHome: true,
              customAmount: null,
              doneAmount: null,
              ingredient: { name: "kanel", unit: "efter_smak" },
            },
            {
              picked: true,
              atHome: false,
              customAmount: "1.5",
              doneAmount: "1.5",
              ingredient: { name: "havregryn", unit: "dl" },
            },
          ],
        },
      }),
      exportedAt,
    );

    expect(result.inkopslistansVal).toEqual([
      {
        ingrediens: "havregryn",
        enhet: "dl",
        plockad: true,
        harHemma: false,
        egenMangd: "1.5",
        mangdNarDenBockadesAv: "1.5",
      },
      {
        ingrediens: "kanel",
        enhet: "efter smak",
        plockad: false,
        harHemma: true,
        egenMangd: null,
        mangdNarDenBockadesAv: null,
      },
    ]);
  });

  it("tar med matdagboken: samtycket, målet och posterna dag för dag, måltid för måltid", () => {
    const entry = {
      meal: "frukost" as const,
      source: "food" as const,
      unit: "g" as const,
      kcalPerBase: 89,
      proteinPerBase: 1.1,
      carbsPerBase: 20,
      fatPerBase: 0.3,
    };
    const result = buildAccountExport(
      source({
        foodDiary: {
          consentedAt: new Date("2026-11-01T07:00:00Z"),
          consentVersion: 1,
          kcalGoal: 1800,
          aiConsentedAt: new Date("2026-12-08T09:00:00Z"),
          aiConsentVersion: 1,
          entries: [
            {
              ...entry,
              date: new Date("2026-11-11T00:00:00Z"),
              meal: "middag",
              name: "Kycklinggryta",
              source: "menu",
              unit: "portion",
              amount: 1.5,
              kcalPerBase: 520,
              proteinPerBase: 40,
              carbsPerBase: 45,
              fatPerBase: 18,
              createdAt: new Date("2026-11-11T17:00:00Z"),
            },
            {
              ...entry,
              date: new Date("2026-11-11T00:00:00Z"),
              name: "Banan",
              amount: 120,
              createdAt: new Date("2026-11-11T07:00:00Z"),
            },
            {
              ...entry,
              date: new Date("2026-11-10T00:00:00Z"),
              name: "Äpple",
              amount: 150,
              createdAt: new Date("2026-11-10T07:00:00Z"),
            },
          ],
        },
      }),
      exportedAt,
    );

    expect(result.matdagbok?.samtycke).toBe("2026-11-01T07:00:00.000Z");
    expect(result.matdagbok?.samtyckesversion).toBe(1);
    expect(result.matdagbok?.dagsmalKcal).toBe(1800);
    expect(result.matdagbok?.samtyckeFoto).toBe("2026-12-08T09:00:00.000Z");
    expect(result.matdagbok?.samtyckesversionFoto).toBe(1);
    expect(
      result.matdagbok?.poster.map((p) => [p.datum, p.maltid, p.vad]),
    ).toEqual([
      ["2026-11-10", "Frukost", "Äpple"],
      ["2026-11-11", "Frukost", "Banan"],
      ["2026-11-11", "Middag", "Kycklinggryta"],
    ]);
    expect(result.matdagbok?.poster[2]).toEqual({
      datum: "2026-11-11",
      maltid: "Middag",
      vad: "Kycklinggryta",
      kalla: "Veckomenyn",
      mangd: 1.5,
      enhet: "portioner",
      kcalCa: 780,
      proteinGramCa: 60,
      kolhydraterGramCa: 68,
      fettGramCa: 27,
      loggad: "2026-11-11T17:00:00.000Z",
    });
  });

  it("tar med träningsschemat dag för dag, momenten i ordning med upplägget", () => {
    const moment = {
      note: null,
      sets: null,
      reps: null,
      repsMax: null,
      durationSeconds: null,
      durationMaxSeconds: null,
      distanceMeters: null,
      perSide: false,
    };
    const result = buildAccountExport(
      source({
        trainingPlan: {
          dayCount: 2,
          dayTitles: ["Helkropp A"],
          createdAt: new Date("2026-11-01T07:00:00Z"),
          updatedAt: new Date("2026-11-02T07:00:00Z"),
          exercises: [
            {
              ...moment,
              day: 1,
              position: 1,
              name: "Plankan",
              kind: "time",
              sets: 3,
              durationSeconds: 45,
            },
            {
              ...moment,
              day: 1,
              position: 0,
              name: "Knäböj",
              kind: "reps",
              sets: 3,
              reps: 10,
              note: "Lugnt tempo",
            },
            {
              ...moment,
              day: 2,
              position: 0,
              name: "Löpning",
              kind: "distance",
              distanceMeters: 5000,
            },
          ],
        },
      }),
      exportedAt,
    );

    expect(result.traningsschema).toEqual({
      antalDagar: 2,
      skapad: "2026-11-01T07:00:00.000Z",
      andrad: "2026-11-02T07:00:00.000Z",
      dagar: [
        {
          dag: "Dag 1",
          rubrik: "Helkropp A",
          moment: [
            {
              namn: "Knäböj",
              typ: "Set × reps",
              upplagg: "3 × 10",
              anteckning: "Lugnt tempo",
            },
            {
              namn: "Plankan",
              typ: "Tid",
              upplagg: "3 × 45 s",
              anteckning: null,
            },
          ],
        },
        {
          dag: "Dag 2",
          rubrik: null,
          moment: [
            {
              namn: "Löpning",
              typ: "Sträcka",
              upplagg: "5 km",
              anteckning: null,
            },
          ],
        },
      ],
    });
  });

  it("släpper fält som inte uttryckligen ska med, även om de skickas in", () => {
    // Om servicen av misstag läser för mycket ska det ändå inte nå filen.
    const leaky = {
      ...source(),
      user: {
        ...source().user,
        id: "user-1",
        role: "admin",
        password: "hemlig-hash",
      },
      accounts: [
        {
          providerId: "google",
          createdAt: exportedAt,
          accessToken: "hemlig-access-token",
          password: "hemlig-hash",
        },
      ],
      sessions: [
        {
          createdAt: exportedAt,
          updatedAt: exportedAt,
          expiresAt: exportedAt,
          ipAddress: null,
          userAgent: null,
          token: "hemlig-token",
        },
      ],
    } as unknown as AccountExportSource;

    const json = JSON.stringify(buildAccountExport(leaky, exportedAt));

    expect(json).not.toContain("user-1");
    expect(json).not.toContain("admin");
    expect(json).not.toContain("hemlig");
  });
});

describe("accountExportFileName", () => {
  it("har datumet i namnet", () => {
    expect(accountExportFileName(exportedAt)).toBe(
      "workeatout-mina-uppgifter-2026-11-12.json",
    );
  });
});

describe("buildAccountExport – Gemini-nyckeln (#61)", () => {
  it("visar att en nyckel finns, men aldrig nyckeln", () => {
    const result = buildAccountExport(
      source({
        geminiCredential: {
          lastFour: "x9Qz",
          createdAt: new Date("2026-12-08T09:00:00Z"),
          validatedAt: new Date("2026-12-08T09:00:01Z"),
        },
      }),
      exportedAt,
    );

    expect(result.geminiNyckel).toEqual({
      slutarPa: "x9Qz",
      sparad: "2026-12-08T09:00:00.000Z",
      kontrollerad: "2026-12-08T09:00:01.000Z",
    });
    const text = JSON.stringify(result);
    expect(text).not.toContain("ciphertext");
    expect(text).not.toContain("authTag");
  });
});
