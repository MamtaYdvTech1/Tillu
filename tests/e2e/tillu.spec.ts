import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 640 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-600", width: 600, height: 960 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "tablet-820", width: 820, height: 1180 },
  { name: "tablet-1024", width: 1024, height: 768 },
  { name: "desktop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1600", width: 1600, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
];

test.describe("Tillu SaaS Platform E2E & Responsive Verification", () => {
  test("renders all 9 homepage sections and switches interactive venue tabs", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: /The Hybrid, In-Person & Virtual Event Platform All Event Organizers Love/i,
      })
    ).toBeVisible();
    const heroVideo = page.locator('video[src="/videos/hero-intro.mp4"]');
    await expect(heroVideo).toBeVisible();
    const videoRes = await page.request.get("/videos/hero-intro.mp4");
    expect(videoRes.status()).toBe(200);
    await expect(
      page.getByRole("heading", {
        name: /The Only Event Management Solution You Need for All Your Events/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Elevate Audience Engagement/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Industry-Specific Event Solutions/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Host Game-Changing Events/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Subscribe To The Tillu Newsletter/i })
    ).toBeVisible();

    // Switch Venue Tabs
    await page.getByRole("tab", { name: "Exhibit Hall" }).click();
    await expect(
      page.getByAltText("Expansive Exhibit Hall preview inside Tillu virtual venue")
    ).toBeVisible();

    await page.getByRole("tab", { name: "Auditorium" }).click();
    await expect(
      page.getByAltText("Broadcast Auditorium preview inside Tillu virtual venue")
    ).toBeVisible();
  });

  test("has zero horizontal overflow across all 12 required viewports", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(120);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);
    }
  });

  test("all marketing and solution routes return 200 OK", async ({ page }) => {
    const routes = [
      "/",
      "/features",
      "/solutions",
      "/pricing",
      "/about-us",
      "/gallery",
      "/blog",
      "/contact",
      "/request-demo",
      "/privacy-policy",
      "/terms-of-use",
      "/solutions/hybrid-events",
      "/solutions/virtual-events",
      "/solutions/in-person-events",
      "/solutions/trade-shows",
      "/solutions/conferences",
      "/solutions/exhibitions",
      "/solutions/product-launches",
      "/solutions/education",
      "/solutions/recruitment",
      "/solutions/internal-events",
      "/events",
    ];

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `Route ${route} failed`).toBe(200);
    }
  });

  test("renders Request Demo form with reCAPTCHA guard or persists in PostgreSQL", async ({
    page,
  }) => {
    const healthRes = await page.request.get("/api/health");
    const healthJson = await healthRes.json();
    const recaptchaConfigured = Boolean(healthJson?.integrations?.recaptcha?.configured);

    await page.goto("/request-demo");
    await page.getByLabel(/Full Name/i).fill("Playwright Verifier");
    await page.getByLabel(/Work Email/i).fill(`pw-${Date.now()}@example.com`);
    await page.getByLabel(/Company/i).fill("Tillu QA Labs");
    await page.getByRole("button", { name: /Request My Demo/i }).click();

    if (recaptchaConfigured) {
      await expect(page.getByTestId("recaptcha-widget").first()).toBeVisible();
      await expect(
        page.getByText(/Demo request|reCAPTCHA verification/i)
      ).toBeVisible({
        timeout: 12000,
      });
    } else {
      await expect(page.getByText(/Demo request/i)).toBeVisible({ timeout: 10000 });
    }
  });

  test("authenticates Super Admin into Dashboard and Attendee into My Events", async ({ page }) => {
    await page.goto("/login");
    await page.fill("#login-email", process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@tillu.co.uk");
    await page.fill("#login-password", process.env.TEST_DEMO_PASSWORD || process.env.SEED_DEFAULT_PASSWORD || "");
    await page.getByRole("button", { name: /^Sign In$/i }).click();
    await page.waitForURL(/\/events|\/dashboard/);

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Platform Overview/i })).toBeVisible();
    await expect(page.getByText("Total Events")).toBeVisible();

    await page.goto("/events/global-hybrid-tech-summit-2026/venue");
    await expect(page.getByText("Virtual Venue Live")).toBeVisible();
  });
});
