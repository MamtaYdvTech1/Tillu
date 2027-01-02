import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-375", width: 375, height: 812 },
];

const DEV_PASSWORD = process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "";
const SUPER_ADMIN_EMAIL = process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@tillu.co.uk";
const ORGANIZER_EMAIL = process.env.SEED_ORGANIZER_EMAIL || "organizer@tillu.co.uk";
const EXHIBITOR_EMAIL = process.env.SEED_EXHIBITOR_EMAIL || "exhibitor@tillu.co.uk";
const ATTENDEE_EMAIL = process.env.SEED_ATTENDEE_EMAIL || "attendee@tillu.co.uk";

async function loginAs(page: import("@playwright/test").Page, email: string) {
  if (!DEV_PASSWORD) {
    throw new Error("Set TEST_DEMO_PASSWORD or SEED_DEFAULT_PASSWORD in environment before running authenticated E2E tests.");
  }
  await page.goto("/login");
  await page.fill("#login-email", email);
  await page.fill("#login-password", DEV_PASSWORD);
  await page.getByRole("button", { name: /^Sign In$/i }).click();
  await page.waitForURL((url) => url.pathname !== "/login", { timeout: 15_000 });
}

test.describe("Enterprise Five-Role Security, Theme & Responsive Suite", () => {
  test("blocks unauthenticated access to all privileged routes and APIs", async ({ page }) => {
    for (const route of [
      "/dashboard",
      "/dashboard/administrators",
      "/dashboard/roles",
      "/dashboard/security",
      "/dashboard/audit-logs",
      "/dashboard/health",
      "/dashboard/finance",
      "/dashboard/organizations",
      "/dashboard/settings",
      "/exhibitor",
    ]) {
      await page.goto(route);
      await page.waitForURL((url) => url.pathname === "/login");
    }

    for (const api of [
      "/api/users",
      "/api/users?roleGroup=admins",
      "/api/roles",
      "/api/security/overview",
      "/api/audit-logs",
      "/api/finance",
      "/api/organizations",
      "/api/settings",
    ]) {
      const res = await page.request.get(api);
      expect([401, 403], `${api} must reject unauthenticated callers`).toContain(res.status());
    }
  });

  test("SUPER_ADMIN sees full Control Center, toggles Light/Dark theme, collapses sidebar & stays overflow-free", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await loginAs(page, SUPER_ADMIN_EMAIL);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Platform Overview" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Administrators", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Security Center", exact: true })).toBeVisible();

    // Theme toggle persists across reload
    await page.getByRole("button", { name: "Switch to dark mode" }).first().click();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
    await page.getByRole("button", { name: "Switch to light mode" }).first().click();

    // Sidebar collapse & expand
    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
    await page.getByRole("button", { name: "Expand sidebar" }).click();

    // Responsive check across all 8 viewports
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Overflow at ${vp.name}`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test("ADMIN is isolated from SUPER_ADMIN routes and APIs", async ({ page }) => {
    await loginAs(page, ADMIN_EMAIL);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Operations Overview" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Administrators" })).toHaveCount(0);

    for (const route of [
      "/dashboard/administrators",
      "/dashboard/roles",
      "/dashboard/security",
      "/dashboard/audit-logs",
      "/dashboard/health",
    ]) {
      await page.goto(route);
      await page.waitForURL((url) => url.pathname === "/dashboard");
    }

    for (const api of [
      "/api/users?roleGroup=admins",
      "/api/roles",
      "/api/security/overview",
      "/api/audit-logs",
    ]) {
      const res = await page.request.get(api);
      expect(res.status(), `ADMIN must receive 403 on ${api}`).toBe(403);
    }

    const patchSettings = await page.request.patch("/api/settings", {
      data: { key: "site_config", value: { siteName: "Hijack" } },
    });
    expect(patchSettings.status()).toBe(403);
  });

  test("EVENT_ORGANIZER, EXHIBITOR, and ATTENDEE stay isolated to their own workspaces", async ({
    page,
  }) => {
    await loginAs(page, ORGANIZER_EMAIL);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Organizer Overview" })).toBeVisible();
    await page.goto("/dashboard/finance");
    await page.waitForURL((url) => url.pathname === "/dashboard");
    expect((await page.request.get("/api/users")).status()).toBe(403);

    // Verify logout clears session cleanly before switching to EXHIBITOR
    await page.getByRole("button", { name: /Sign Out/i }).first().click();
    await page.waitForURL((url) => url.pathname === "/login", { timeout: 15_000 });
    await page.context().clearCookies();

    await loginAs(page, EXHIBITOR_EMAIL);
    await page.goto("/exhibitor");
    await expect(page.getByRole("heading", { name: "Exhibitor Workspace" })).toBeVisible();
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname === "/my-events");
    expect((await page.request.get("/api/finance")).status()).toBe(403);

    await page.context().clearCookies();

    await loginAs(page, ATTENDEE_EMAIL);
    await page.goto("/my-events");
    await expect(page.getByRole("heading", { name: /My Events/i })).toBeVisible();
    await page.goto("/exhibitor");
    await page.waitForURL((url) => url.pathname === "/my-events");
    expect((await page.request.get("/api/exhibitor/workspace")).status()).toBe(403);
  });
});
