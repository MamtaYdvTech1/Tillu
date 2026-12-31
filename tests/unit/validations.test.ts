import { describe, expect, it } from "vitest";
import {
  signUpSchema,
  demoRequestSchema,
  contactMessageSchema,
  newsletterSchema,
  eventCreateSchema,
  pollCreateSchema,
} from "@/lib/validations/schemas";
import { isAdminRole, canManageEvents, isSuperAdmin } from "@/lib/auth/permissions";
import { formatCurrency, slugify } from "@/lib/utils";

describe("Tillu Zod Validation Schemas", () => {
  it("validates strong user registration passwords and rejects weak passwords", () => {
    const valid = signUpSchema.safeParse({
      name: "Alex Taylor",
      email: "ALEX@EXAMPLE.COM",
      password: "Password123!",
      role: "ATTENDEE",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("alex@example.com");
    }

    const weak = signUpSchema.safeParse({
      name: "Alex Taylor",
      email: "alex@example.com",
      password: "weak",
    });
    expect(weak.success).toBe(false);
  });

  it("validates demo requests, contact forms, and newsletters", () => {
    expect(
      demoRequestSchema.safeParse({
        name: "Samira Khan",
        email: "samira@acme.co.uk",
        eventType: "Hybrid",
      }).success
    ).toBe(true);

    expect(
      contactMessageSchema.safeParse({
        name: "Samira",
        email: "bad-email",
        message: "Hello",
      }).success
    ).toBe(false);

    expect(newsletterSchema.safeParse({ email: "news@tillu.co.uk" }).success).toBe(true);
  });

  it("validates event creation and poll options limits", () => {
    expect(
      eventCreateSchema.safeParse({
        title: "Annual Hybrid Summit",
        summary: "An executive hybrid event for global teams.",
        description: "Full two-day conference with virtual lobby, auditorium, and booths.",
        eventType: "HYBRID",
        startDate: "2026-09-10T09:00:00Z",
        endDate: "2026-09-11T17:00:00Z",
      }).success
    ).toBe(true);

    expect(
      pollCreateSchema.safeParse({
        eventId: "ev_1",
        question: "Favorite track?",
        options: ["Only One"],
      }).success
    ).toBe(false);
  });
});

describe("RBAC Permissions & Formatting Utilities", () => {
  it("enforces role boundaries accurately", () => {
    expect(isSuperAdmin("SUPER_ADMIN")).toBe(true);
    expect(isSuperAdmin("ADMIN")).toBe(false);
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("EVENT_ORGANIZER")).toBe(false);
    expect(canManageEvents("EVENT_ORGANIZER")).toBe(true);
    expect(canManageEvents("ATTENDEE")).toBe(false);
  });

  it("formats GBP currency and slugs consistently", () => {
    expect(formatCurrency("99.00", "GBP")).toBe("£99");
    expect(formatCurrency(10000, "GBP")).toBe("£10,000");
    expect(slugify("Global Hybrid Tech Summit 2026!")).toBe(
      "global-hybrid-tech-summit-2026"
    );
  });
});
