import { describe, expect, it } from "vitest";
import { canDelete, canEdit, canShare, canView, roleFor } from "../lib/permissions";

const doc = { owner_id: "u-ana" };

describe("roleFor", () => {
  it("gives the owner the owner role regardless of shares", () => {
    expect(roleFor(doc, "u-ana", null)).toBe("owner");
    expect(roleFor(doc, "u-ana", "viewer")).toBe("owner");
  });
  it("uses the share role for other users", () => {
    expect(roleFor(doc, "u-ben", "editor")).toBe("editor");
    expect(roleFor(doc, "u-ben", "viewer")).toBe("viewer");
  });
  it("denies users with no share", () => {
    expect(roleFor(doc, "u-cara", null)).toBeNull();
    expect(roleFor(doc, "u-cara", undefined)).toBeNull();
  });
  it("ignores unknown role values", () => {
    expect(roleFor(doc, "u-ben", "admin" as any)).toBeNull();
  });
});

describe("capabilities", () => {
  it("lets viewers read but not edit, share or delete", () => {
    expect(canView("viewer")).toBe(true);
    expect(canEdit("viewer")).toBe(false);
    expect(canShare("viewer")).toBe(false);
    expect(canDelete("viewer")).toBe(false);
  });
  it("lets editors edit but not share or delete", () => {
    expect(canEdit("editor")).toBe(true);
    expect(canShare("editor")).toBe(false);
    expect(canDelete("editor")).toBe(false);
  });
  it("lets only the owner share and delete", () => {
    expect(canShare("owner")).toBe(true);
    expect(canDelete("owner")).toBe(true);
  });
  it("gives no access when role is null", () => {
    expect(canView(null)).toBe(false);
    expect(canEdit(null)).toBe(false);
  });
});
