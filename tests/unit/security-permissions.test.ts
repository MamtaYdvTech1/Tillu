import { describe, expect, it } from "vitest";
import { RoleName } from "@prisma/client";
import {
  canManageEvents,
  csvCell,
  isAdminRole,
  isSuperAdmin,
} from "@/lib/auth/permissions";
import { checkRateLimit, sanitizePlainText } from "@/lib/security/rate-limit";
import {
  adminCreateUserSchema,
  blogPostSchema,
  contactUpdateSchema,
} from "@/lib/validations/schemas";

describe("Security, RBAC Permissions & Validation Helpers", () => {
  it("enforces RBAC role hierarchy accurately", () => {
    expect(isSuperAdmin(RoleName.SUPER_ADMIN)).toBe(true);
    expect(isSuperAdmin(RoleName.ADMIN)).toBe(false);
    expect(isSuperAdmin(RoleName.ATTENDEE)).toBe(false);

    expect(isAdminRole(RoleName.SUPER_ADMIN)).toBe(true);
    expect(isAdminRole(RoleName.ADMIN)).toBe(true);
    expect(isAdminRole(RoleName.EVENT_ORGANIZER)).toBe(false);
    expect(isAdminRole(RoleName.ATTENDEE)).toBe(false);

    expect(canManageEvents(RoleName.SUPER_ADMIN)).toBe(true);
    expect(canManageEvents(RoleName.ADMIN)).toBe(true);
    expect(canManageEvents(RoleName.EVENT_ORGANIZER)).toBe(true);
    expect(canManageEvents(RoleName.EXHIBITOR)).toBe(false);
    expect(canManageEvents(RoleName.ATTENDEE)).toBe(false);
  });

  it("prevents CSV formula injection and escapes quotes cleanly", () => {
    expect(csvCell('=cmd|"/C calc"!A0')).toBe('"\'=cmd|""/C calc""!A0"');
    expect(csvCell("+1+1")).toBe('"\'+1+1"');
    expect(csvCell("@SUM(A1)")).toBe('"\'@SUM(A1)"');
    expect(csvCell("Normal Text\nNext Line")).toBe('"Normal Text Next Line"');
  });

  it("sanitizes HTML brackets and enforces sliding window rate limits", () => {
    expect(sanitizePlainText("  <script>alert(1)</script>Hello\u0000  ")).toBe(
      "scriptalert(1)/scriptHello"
    );

    const key = `unit-test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("validates Blog SEO, Contact Update, and Admin User schemas", () => {
    expect(
      blogPostSchema.safeParse({
        title: "Enterprise Hybrid Events",
        excerpt: "Guide to scalable global hybrid event platforms.",
        content: "Detailed multi-paragraph enterprise guide for organizers worldwide.",
        seoTitle: "Enterprise Hybrid Events | Tillu",
        metaDescription: "Learn how enterprises run high-ROI hybrid events globally.",
        isPublished: true,
      }).success
    ).toBe(true);

    expect(
      contactUpdateSchema.safeParse({
        id: "msg_1",
        status: "RESOLVED",
        internalNotes: "Followed up via phone.",
      }).success
    ).toBe(true);

    expect(
      adminCreateUserSchema.safeParse({
        name: "Jane Ops",
        email: "jane@tillu.co.uk",
        password: "weak",
        roleName: "ADMIN",
      }).success
    ).toBe(false);

    expect(
      adminCreateUserSchema.safeParse({
        name: "Jane Ops",
        email: "jane@tillu.co.uk",
        password: "StrongPass2026!",
        roleName: "ADMIN",
      }).success
    ).toBe(true);
  });
});
