import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { withMinimumDuration } from "@/lib/rules/timing";

describe("withMinimumDuration", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("väntar till golvet när arbetet går snabbt", async () => {
    let klar = false;
    const resultat = withMinimumDuration(Promise.resolve("svar"), 500).then(
      (value) => {
        klar = true;
        return value;
      },
    );

    await vi.advanceTimersByTimeAsync(499);
    expect(klar).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await resultat).toBe("svar");
  });

  it("väntar inte extra när arbetet tar längre tid än golvet", async () => {
    const langsamt = new Promise<string>((resolve) =>
      setTimeout(() => resolve("sent"), 800),
    );
    const resultat = withMinimumDuration(langsamt, 500);

    await vi.advanceTimersByTimeAsync(800);
    expect(await resultat).toBe("sent");
  });

  it("väntar till golvet även när arbetet kastar ett fel", async () => {
    let klar = false;
    const resultat = withMinimumDuration(
      Promise.reject(new Error("fel")),
      500,
    ).catch((error: Error) => {
      klar = true;
      return error.message;
    });

    await vi.advanceTimersByTimeAsync(499);
    expect(klar).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await resultat).toBe("fel");
  });
});
