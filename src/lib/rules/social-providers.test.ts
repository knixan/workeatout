import { describe, expect, it } from "vitest";

import {
  configuredSocialProviders,
  signInMethods,
  socialProviderOptions,
} from "@/lib/rules/social-providers";

const google = { GOOGLE_CLIENT_ID: "g-id", GOOGLE_CLIENT_SECRET: "g-hemlis" };
const facebook = {
  FACEBOOK_CLIENT_ID: "f-id",
  FACEBOOK_CLIENT_SECRET: "f-hemlis",
};

describe("configuredSocialProviders", () => {
  it("utan nycklar visas inga knappar", () => {
    expect(configuredSocialProviders({})).toEqual([]);
  });

  it("bara tjänster med både id och hemlighet", () => {
    expect(configuredSocialProviders({ GOOGLE_CLIENT_ID: "g-id" })).toEqual([]);
    expect(configuredSocialProviders(facebook)).toEqual(["facebook"]);
    expect(configuredSocialProviders({ ...facebook, ...google })).toEqual([
      "google",
      "facebook",
    ]);
  });
});

describe("socialProviderOptions", () => {
  it("tar bara med tjänster som har nycklar", () => {
    expect(socialProviderOptions({})).toEqual({});
    expect(Object.keys(socialProviderOptions(google))).toEqual(["google"]);
  });

  it("Facebook kräver bekräftad e-post, Google gör det själv", () => {
    const options = socialProviderOptions({ ...google, ...facebook });
    expect(options.facebook).toMatchObject({
      clientId: "f-id",
      clientSecret: "f-hemlis",
      requireEmailVerification: true,
    });
    expect(options.google).not.toHaveProperty("requireEmailVerification");
  });

  it("sparar ingen profilbild", () => {
    const options = socialProviderOptions({ ...google, ...facebook });
    for (const provider of [options.google, options.facebook]) {
      const map = (provider as unknown as { mapProfileToUser: () => unknown })
        .mapProfileToUser;
      expect(map()).toEqual({ image: undefined });
    }
  });
});

describe("signInMethods", () => {
  it("e-post och lösenord", () => {
    expect(signInMethods([{ providerId: "credential" }])).toEqual({
      hasPassword: true,
      providers: [],
    });
  });

  it("bara Google, inget lösenord", () => {
    expect(signInMethods([{ providerId: "google" }])).toEqual({
      hasPassword: false,
      providers: ["google"],
    });
  });

  it("båda sätten, och okända tjänster räknas inte", () => {
    expect(
      signInMethods([
        { providerId: "facebook" },
        { providerId: "apple" },
        { providerId: "credential" },
        { providerId: "google" },
      ]),
    ).toEqual({ hasPassword: true, providers: ["google", "facebook"] });
  });
});
