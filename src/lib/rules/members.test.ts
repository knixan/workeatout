import { describe, expect, it } from "vitest";

import {
  canManageMember,
  clampPage,
  MEMBERS_PER_PAGE,
  pageCount,
  pageOffset,
} from "@/lib/rules/members";

describe("canManageMember", () => {
  it("admin kan ändra en annan medlem", () => {
    expect(canManageMember("admin-1", "medlem-1")).toBe(true);
  });

  it("admin kan aldrig ändra sig själv", () => {
    expect(canManageMember("admin-1", "admin-1")).toBe(false);
  });
});

describe("pageCount", () => {
  it("är minst en sida, även utan medlemmar", () => {
    expect(pageCount(0)).toBe(1);
  });

  it("räknar upp till en hel sida", () => {
    expect(pageCount(MEMBERS_PER_PAGE)).toBe(1);
    expect(pageCount(MEMBERS_PER_PAGE + 1)).toBe(2);
    expect(pageCount(25, 10)).toBe(3);
  });
});

describe("clampPage", () => {
  it("behåller en sida som finns", () => {
    expect(clampPage(2, 25 + MEMBERS_PER_PAGE)).toBe(2);
  });

  it("en sida efter den sista blir den sista", () => {
    expect(clampPage(9, MEMBERS_PER_PAGE + 1)).toBe(2);
  });

  it("sida 0 eller mindre blir den första", () => {
    expect(clampPage(0, 100)).toBe(1);
    expect(clampPage(-3, 100)).toBe(1);
  });
});

describe("pageOffset", () => {
  it("första sidan börjar från början", () => {
    expect(pageOffset(1)).toBe(0);
  });

  it("hoppar över sidorna före", () => {
    expect(pageOffset(3, 10)).toBe(20);
  });
});
