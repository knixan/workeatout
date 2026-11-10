import { describe, expect, it } from "vitest";

import {
  MEMBER_SEARCH_MAX,
  memberIdSchema,
  memberPageSchema,
  memberSearchSchema,
  setMemberRoleSchema,
} from "@/lib/schemas/member";

describe("memberSearchSchema", () => {
  it("tar bort mellanslag runt sökningen", () => {
    expect(memberSearchSchema.parse("  anna ")).toBe("anna");
  });

  it("tomt, för långt eller två ?sok= blir ingen sökning", () => {
    expect(memberSearchSchema.parse("   ")).toBeUndefined();
    expect(memberSearchSchema.parse(undefined)).toBeUndefined();
    expect(
      memberSearchSchema.parse("a".repeat(MEMBER_SEARCH_MAX + 1)),
    ).toBeUndefined();
    expect(memberSearchSchema.parse(["anna", "bertil"])).toBeUndefined();
  });
});

describe("memberPageSchema", () => {
  it("läser sidan från adressen", () => {
    expect(memberPageSchema.parse("3")).toBe(3);
  });

  it("allt annat blir sida 1", () => {
    expect(memberPageSchema.parse(undefined)).toBe(1);
    expect(memberPageSchema.parse("0")).toBe(1);
    expect(memberPageSchema.parse("-2")).toBe(1);
    expect(memberPageSchema.parse("1.5")).toBe(1);
    expect(memberPageSchema.parse("abc")).toBe(1);
  });
});

describe("memberIdSchema", () => {
  it("kräver ett id", () => {
    expect(memberIdSchema.safeParse({ userId: "" }).success).toBe(false);
    expect(memberIdSchema.safeParse({}).success).toBe(false);
    expect(memberIdSchema.safeParse({ userId: "abc" }).success).toBe(true);
  });
});

describe("setMemberRoleSchema", () => {
  it("godkänner bara rollerna som finns", () => {
    expect(
      setMemberRoleSchema.safeParse({ userId: "abc", role: "admin" }).success,
    ).toBe(true);
    expect(
      setMemberRoleSchema.safeParse({ userId: "abc", role: "user" }).success,
    ).toBe(true);
    expect(
      setMemberRoleSchema.safeParse({ userId: "abc", role: "superadmin" })
        .success,
    ).toBe(false);
  });
});
