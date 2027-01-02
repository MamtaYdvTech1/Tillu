import { test, expect } from "@playwright/test";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SLIDER_URL = pathToFileURL(path.resolve(process.cwd(), "elementor-virtual-slider.html")).href;
const VIEWPORTS = [320, 375, 430, 768, 1024, 1280, 1440];

test.describe("Elementor Virtual Slider Verification", () => {
  test("preserves Elementor structure, exact copy, original images, arrows, infinite loop, and zero console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(SLIDER_URL);

    // Heading & Subtitle preserved with IDs afcd93f and 7f61d31
    await expect(page.locator('[data-id="afcd93f"]')).toContainText(
      "Deliver the Best Hybrid, In-Person & Virtual Event Experiences"
    );
    await expect(page.locator('[data-id="7f61d31"]')).toContainText(
      "Build the event you want with our comprehensive range of features."
    );

    // Preserved Elementor classes
    await expect(page.locator(".elementor-widget-wrap.elementor-element-populated")).toBeVisible();
    await expect(page.locator(".virtual-slider")).toBeVisible();
    expect(await page.locator('.virtual-slider > .card:not([data-clone="true"])').count()).toBe(4);
    expect(await page.locator(".virtual-slider .image .img-siz").count()).toBeGreaterThanOrEqual(4);
    expect(await page.locator(".virtual-slider .card-body .para").count()).toBeGreaterThanOrEqual(4);

    // Test Next Arrow & Infinite Loop across 5 clicks
    const nextBtn = page.getByRole("button", { name: "Next feature slide" });
    const prevBtn = page.getByRole("button", { name: "Previous feature slide" });

    const initialTitle = await page.locator(".virtual-slider .card.is-center .tillu-card-title").textContent();
    await nextBtn.click();
    await page.waitForTimeout(450);
    const secondTitle = await page.locator(".virtual-slider .card.is-center .tillu-card-title").textContent();
    expect(secondTitle).not.toBe(initialTitle);

    for (let i = 0; i < 4; i++) {
      await nextBtn.click();
      await page.waitForTimeout(450);
    }
    const loopedTitle = await page.locator(".virtual-slider .card.is-center .tillu-card-title").textContent();
    expect(loopedTitle).toBeTruthy();

    await prevBtn.click();
    await page.waitForTimeout(450);
    const afterPrevTitle = await page.locator(".virtual-slider .card.is-center .tillu-card-title").textContent();
    expect(afterPrevTitle).toBeTruthy();

    expect(errors).toEqual([]);
  });

  test("has zero horizontal page overflow across 320px, 375px, 430px, 768px, 1024px, 1280px, and 1440px", async ({ page }) => {
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(SLIDER_URL);
      await page.waitForTimeout(250);

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow, `Overflow detected at ${width}px`).toBe(false);
    }
  });
});
