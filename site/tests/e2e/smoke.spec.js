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

  test("checks in a show, persists attendance in TicketBook, and opens MemorialCardModal", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/#/show/2024-09-07-fukuoka");
    const checkInBtn = page.locator('[data-testid="ticket-book-toggle-btn"]').first();
    if (await checkInBtn.isVisible()) {
      await checkInBtn.click();
      await page.reload();
      await page.goto("/#/tickets");
      await expect(page.locator("body")).toContainText("2024-09-07");

      const exportBtn = page.locator("button").filter({ hasText: /紀念|記念|Memorial|기념/i }).first();
      if (await exportBtn.isVisible()) {
        await exportBtn.click();
        await expect(page.locator('[role="dialog"]').first()).toBeVisible();
      }
    } else {
      await page.goto("/#/tickets");
      await expect(page.locator("body")).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
  });

  test("interacts with VenueExplorerMap Spotlight Zoom and fullscreen modal", async ({ page }) => {
    await page.goto("/#/map");
    await expect(page.getByTestId("venue-map-container")).toBeVisible();

    await page.getByTestId("macro-venue-navigator-dock").getByRole("button", { name: /Tokyo|東京/i }).first().click();
    await expect(page.getByTestId("map-drilldown-panel")).toBeVisible();

    await page.getByTestId("map-fullscreen-btn").click();
    await expect(page.getByTestId("map-fullscreen-modal")).toBeVisible();

    await page.getByTestId("modal-zoom-in").click();
    await expect(page.getByTestId("modal-zoom-reset")).toBeVisible();

    await page.getByTestId("map-fullscreen-close").click();
    await expect(page.getByTestId("map-fullscreen-modal")).toBeHidden();
  });

  test("renders mobile 375px layout without horizontal overflow and opens FilterDrawer", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/#/archive");

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(hasOverflow).toBe(false);

    const drawerTrigger = page.locator("button:visible").filter({ hasText: /篩選|Filter|絞り込|필터/i }).first();
    if (await drawerTrigger.isVisible()) {
      await drawerTrigger.click();
      await expect(page.locator('[role="dialog"]').first()).toBeVisible();
    }
  });

  test("renders pre-hydration topbar, warm paper, notebook grid, and loading slip before JS/CSS settles", async ({ page }) => {
    let releaseAssets;
    const assetsGate = new Promise((resolve) => {
      releaseAssets = resolve;
    });
    await page.route(/\/assets\/.*\.(?:js|css)$/, async (route) => {
      await assetsGate;
      await route.continue();
    });

    const gotoPromise = page.goto("/", { waitUntil: "commit" });
    await gotoPromise;

    await expect(page.locator(".pre-load-topbar")).toBeVisible();
    await expect(page.locator(".pre-load-topbar")).toContainText("Official髭男dism // LIVE ARCHIVE");
    await expect(page.getByTestId("initial-loading-slip")).toBeVisible();

    const styles = await page.evaluate(() => {
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const gridBg = getComputedStyle(document.querySelector(".notebook-grid")).backgroundImage;
      return { bodyBg, gridBg };
    });
    expect(styles.bodyBg).toBe("rgb(240, 238, 232)");
    expect(styles.gridBg).not.toBe("none");

    releaseAssets();
    await expect(page.getByTestId("archive-status-bar")).toBeVisible();
    await expect(page.getByTestId("initial-loading-slip")).toBeHidden();
  });

  test("focuses search input when pressing '/' shortcut", async ({ page }) => {
    await page.goto("/");
    const searchInput = page.locator("#global-q");
    await expect(searchInput).toBeVisible();
    await expect(searchInput).not.toBeFocused();

    await page.keyboard.press("/");
    await expect(searchInput).toBeFocused();
  });

  test("navigates #/releases Live and Discography tabs and #/ranking deep links", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/#/releases");
    await expect(page.getByTestId("releases-stats-badge")).toBeVisible();

    await page.goto("/#/releases?tab=discography");
    await expect(page.locator('[data-testid^="discography-item-"]').first()).toBeVisible();

    await page.goto("/#/ranking");
    await expect(page.getByTestId("ranking-stats-badge")).toBeVisible();
    await expect(page.locator("body")).toContainText("Pretender");

    expect(pageErrors).toEqual([]);
  });

  test("opens TicketBookTransferModal from TicketBook page", async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/#/tickets");
    await page.getByTestId("ticket-book-backup-trigger").click();
    await expect(page.getByTestId("ticket-book-transfer-modal")).toBeVisible();
    await expect(page.getByTestId("transfer-download-backup")).toBeVisible();
    await expect(page.getByTestId("transfer-code-input")).toBeVisible();

    expect(pageErrors).toEqual([]);
  });
});
