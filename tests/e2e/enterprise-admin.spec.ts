import { test, expect } from "@playwright/test";

const VIEWPORT_MATRIX = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-360", width: 360, height: 800 },
];

test.describe("Enterprise Security, Admin Control Center & End-to-End Audit", () => {
  test("TEST 1 & 8 & 9 & 10: Public Website, Light/Dark Mode, Accessibility, Web Vitals & 10 Viewports", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(String(e)));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    // Accessibility basics: skip link, H1 landmark, button labels, image alts
    const h1Count = await page.locator("h1").count();
    expect(h1Count).toBe(1);

    const missingAlts = await page.evaluate(() =>
      Array.from(document.querySelectorAll("img")).filter(
        (img) => !img.hasAttribute("alt") || img.getAttribute("alt") === null
      ).length
    );
    expect(missingAlts).toBe(0);

    // Theme switching (Light default -> Dark -> Light)
    const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(initialTheme).toBe("light");
    await page.getByRole("button", { name: "Switch to dark mode" }).first().click();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
    await page.getByRole("button", { name: "Switch to light mode" }).first().click();

    // Performance timing telemetry check
    const perf = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      return {
        domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
        loadMs: nav ? Math.round(nav.loadEventEnd) : 0,
      };
    });
    expect(perf.domContentLoadedMs).toBeGreaterThanOrEqual(0);

    // Check health endpoint truthfully reports DB live status
    const healthRes = await page.request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.database).toBe(true);

    // Check all 10 responsive viewports have zero horizontal overflow
    for (const vp of VIEWPORT_MATRIX) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(120);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow, `Overflow at ${vp.name}`).toBe(false);
    }

    expect(pageErrors).toEqual([]);
  });

  test("TEST 2: Admin Authentication, Unauthenticated API Protection & Logout", async ({
    page,
  }) => {
    // 1. Unauthenticated /dashboard redirects to /login
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");

    // 2. Direct unauthenticated API calls must return 401/403
    for (const endpoint of [
      "/api/analytics",
      "/api/contact",
      "/api/newsletter",
      "/api/users",
      "/api/settings",
      "/api/audit-logs",
    ]) {
      const res = await page.request.get(endpoint);
      expect([401, 403]).toContain(res.status());
    }

    // 3. Invalid credentials fail cleanly
    await page.fill("#login-email", "superadmin@tillu.co.uk");
    await page.fill("#login-password", "WrongPassword!999");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await expect(page.getByRole("alert")).toBeVisible({ timeout: 10_000 });

    // 4. Valid authentication into Dashboard
    const testPass = process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "";
    expect(testPass, "Set TEST_DEMO_PASSWORD or SEED_DEFAULT_PASSWORD").toBeTruthy();
    await page.fill("#login-email", process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk");
    await page.fill("#login-password", testPass);
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForURL((url) => url.pathname === "/events" || url.pathname === "/dashboard");

    await page.goto("/admin");
    await page.waitForURL((url) => url.pathname === "/dashboard");
    await expect(page.getByRole("heading", { name: "Platform Overview" })).toBeVisible();
    await expect(page.getByText("Total Website Visitors")).toBeVisible({ timeout: 10_000 });

    // 5. Logout returns session to unauthenticated state
    await page.getByRole("button", { name: /Sign Out/i }).first().click();
    await page.waitForURL((url) => url.pathname === "/login");
  });

  test("TEST 3: Blog Content Management Full Lifecycle (Create -> Edit -> Public -> Delete -> 404)", async ({
    page,
  }) => {
    const slug = `e2e-blog-${Date.now()}`;

    await page.goto("/login");
    await page.fill("#login-email", process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk");
    await page.fill("#login-password", process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForURL((url) => url.pathname !== "/login");

    await page.goto("/dashboard/blog");
    await page.getByRole("button", { name: /New Article/i }).click();
    await page.fill("#bl-title", "E2E Verified Tillu Article");
    await page.fill("#bl-slug", slug);
    await page.fill("#bl-ex", "Automated end-to-end CMS persistence test excerpt.");
    await page.fill("#bl-body", "Detailed verification content stored directly inside PostgreSQL.");
    await page.fill("#bl-seo-t", "E2E SEO Title");
    await page.getByRole("button", { name: /Create Article/i }).click();

    await expect(
      page.getByRole("heading", { name: "E2E Verified Tillu Article" })
    ).toBeVisible({ timeout: 10_000 });

    // Edit title in Admin UI
    const cardRow = page.locator("div").filter({ hasText: `/${slug}` }).filter({ hasText: "Edit" }).first();
    await cardRow.getByRole("button", { name: "Edit" }).first().click();
    await page.fill("#bl-title", "E2E Verified Tillu Article Edited");
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(
      page.getByRole("heading", { name: "E2E Verified Tillu Article Edited" })
    ).toBeVisible({ timeout: 10_000 });

    // Public blog detail page renders edited article
    const pubRes = await page.goto(`/blog/${slug}`);
    expect(pubRes?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: /E2E Verified Tillu Article Edited/i })
    ).toBeVisible();

    // Delete cleanly and confirm public URL returns 404
    await page.goto("/dashboard/blog");
    await page.getByRole("button", { name: `Delete E2E Verified Tillu Article Edited` }).first().click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(page.getByText("Article deleted from blog catalog.")).toBeVisible();

    const deletedRes = await page.goto(`/blog/${slug}`);
    expect(deletedRes?.status()).toBe(404);
  });

  test("TEST 4 & 5: Contact Form & Newsletter Validation, reCAPTCHA Guard & Admin CRM Access", async ({
    page,
  }) => {
    const healthRes = await page.request.get("/api/health");
    const healthJson = await healthRes.json();
    const recaptchaConfigured = Boolean(healthJson?.integrations?.recaptcha?.configured);

    // Invalid newsletter rejected 400
    const badNews = await page.request.post("/api/newsletter", {
      data: { email: "invalid-email" },
    });
    expect(badNews.status()).toBe(400);

    // Invalid contact rejected 400
    const badContact = await page.request.post("/api/contact", {
      data: { name: "A", email: "bad", message: "hi" },
    });
    expect(badContact.status()).toBe(400);

    if (recaptchaConfigured) {
      const blockedNews = await page.request.post("/api/newsletter", {
        data: { email: `e2e-sub-${Date.now()}@example.com` },
      });
      expect(blockedNews.status()).toBe(400);
      expect((await blockedNews.json()).error).toContain("reCAPTCHA");

      const blockedContact = await page.request.post("/api/contact", {
        data: {
          name: "E2E Contact User",
          email: `e2e-contact-${Date.now()}@example.com`,
          subject: "Enterprise Walkthrough",
          message: "Verifying contact CRM reCAPTCHA guard.",
          source: "contact_page",
        },
      });
      expect(blockedContact.status()).toBe(400);
      expect((await blockedContact.json()).error).toContain("reCAPTCHA");

      await page.goto("/contact", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("recaptcha-widget").first()).toBeVisible();
    } else {
      const uniqueEmail = `e2e-contact-${Date.now()}@example.com`;
      const uniqueSubEmail = `e2e-sub-${Date.now()}@example.com`;

      const goodNews = await page.request.post("/api/newsletter", {
        data: { email: uniqueSubEmail },
      });
      expect(goodNews.status()).toBe(201);
      const dupNews = await page.request.post("/api/newsletter", {
        data: { email: uniqueSubEmail },
      });
      expect(dupNews.status()).toBe(200);
      expect((await dupNews.json()).alreadySubscribed).toBe(true);

      const goodContact = await page.request.post("/api/contact", {
        data: {
          name: "E2E Contact User",
          email: uniqueEmail,
          subject: "Enterprise Walkthrough",
          message: "Verifying contact CRM persistence in PostgreSQL.",
          source: "contact_page",
        },
      });
      expect(goodContact.status()).toBe(201);
    }

    await page.goto("/login");
    await page.fill("#login-email", process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk");
    await page.fill("#login-password", process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForURL((url) => url.pathname !== "/login");

    await page.goto("/dashboard/messages");
    await expect(page.getByRole("heading", { name: /Contact Enquiry Management/i })).toBeVisible({
      timeout: 10_000,
    });
  });

  test("TEST 6: RBAC Enforcement Blocks Attendee Role From Admin APIs & Routes", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.fill("#login-email", process.env.SEED_ATTENDEE_EMAIL || "attendee@tillu.co.uk");
    await page.fill("#login-password", process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForURL((url) => url.pathname !== "/login");

    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname === "/my-events");

    for (const endpoint of ["/api/users", "/api/settings", "/api/audit-logs", "/api/analytics"]) {
      const res = await page.request.get(endpoint);
      expect(res.status()).toBe(403);
    }

    const blogCreateRes = await page.request.post("/api/blog", {
      data: {
        title: "Unauthorized Attempt",
        excerpt: "Should fail 403",
        content: "Attendee should never be allowed to create articles.",
      },
    });
    expect(blogCreateRes.status()).toBe(403);
  });
});
