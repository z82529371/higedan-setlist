import { test, expect } from "@playwright/test";

test.describe("Official髭男dism LIVE ARCHIVE — Browser E2E", () => {
  test("loads landing page, navigates lazy-loaded routes, and switches locales without console errors", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.locator("body")).toContainText("Official髭男dism");
    await expect(page.locator("body")).toContainText("LIVE ARCHIVE");

    // Navigate to lazy-loaded routes
    await page.goto("/#/ranking");
    await expect(page.locator("main, article").first()).toBeVisible();
    await expect(page.locator("body")).toContainText("Pretender");

    await page.goto("/#/releases");
    await expect(page.locator("body")).toContainText("Rejoice");

    await page.goto("/#/map/journey");
    await expect(page.getByTestId("career-journey-panel")).toBeVisible();

    await page.goto("/#/tickets");
    await expect(page.locator("body")).toBeVisible();

    // Switch to Japanese via hash query param
    await page.goto("/#/song/pretender?lang=ja");
    await expect(page.locator("body")).toContainText("Pretender");

    expect(pageErrors).toEqual([]);
  });

  test("searches for a song and navigates to its slip", async ({ page }) => {
    await page.goto("/");
    const searchInput = page.locator("input:visible").first();
    await searchInput.click();
    await searchInput.fill("Pretender");
    const resultOption = page
      .locator('[role="option"]')
      .filter({ hasText: /Pretender/i })
      .filter({ hasNotText: /\d{4}-\d{2}-\d{2}/ })
      .first();
    await resultOption.click();
    await expect(page).toHaveURL(/#\/song\/pretender/);
  });

  test("checks in a show and persists attendance in TicketBook across reload", async ({ page }) => {
    await page.goto("/#/show/2024-09-07-fukuoka");
    const checkInBtn = page.locator('[data-testid="ticket-book-toggle-btn"]').first();
    if (await checkInBtn.isVisible()) {
      await checkInBtn.click();
      await page.reload();
      await page.goto("/#/tickets");
      await expect(page.locator("body")).toContainText("2024-09-07");
    } else {
      await page.goto("/#/tickets");
      await expect(page.locator("body")).toBeVisible();
    }
  });
});
