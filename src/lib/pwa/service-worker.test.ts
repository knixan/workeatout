import { describe, expect, it } from "vitest";

import {
  SERVICE_WORKER_REGISTRATION,
  SERVICE_WORKER_URL,
} from "@/lib/pwa/service-worker";

describe("SERVICE_WORKER_REGISTRATION", () => {
  it("är giltig JavaScript", () => {
    expect(() => new Function(SERVICE_WORKER_REGISTRATION)).not.toThrow();
  });

  it("registrerar Serwists sw.js för hela appen och hämtar den alltid från servern", () => {
    let registered: { url: string; options: RegistrationOptions } | undefined;
    const navigator = {
      serviceWorker: {
        register(url: string, options: RegistrationOptions) {
          registered = { url, options };
          return Promise.resolve();
        },
      },
    };
    new Function("navigator", SERVICE_WORKER_REGISTRATION)(navigator);

    expect(registered).toEqual({
      url: SERVICE_WORKER_URL,
      options: { scope: "/", updateViaCache: "none" },
    });
  });

  it("gör ingenting i en webbläsare utan service workers", () => {
    expect(() =>
      new Function("navigator", SERVICE_WORKER_REGISTRATION)({}),
    ).not.toThrow();
  });

  it("tyst när registreringen misslyckas (t.ex. privat läge)", async () => {
    const failing = {
      serviceWorker: {
        register: () => Promise.reject(new Error("avstängt")),
      },
    };
    new Function("navigator", SERVICE_WORKER_REGISTRATION)(failing);
    // Ett ohanterat avvisat löfte skulle få Vitest att falla.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});
