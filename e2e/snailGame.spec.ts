import { test, expect } from '@playwright/test';

test.describe('Jalur Siput - Start Menu', () => {
  test('shows start menu with Continue, New Game, and moving background snail before entering game', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-testid="start-menu"]')).toBeVisible();
    await expect(page.locator('[data-testid="continue-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="new-game-button"]')).toBeVisible();
    await expect(page.locator('[data-testid="menu-background-snail"]')).toBeVisible();

    await page.locator('[data-testid="continue-button"]').click();
    await expect(page.locator('[data-testid="snail-game-container"]')).toBeVisible();
  });
});

test.describe('Jalur Siput - Backward Movement, Intersections & Level Progression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    const newGameBtn = page.locator('[data-testid="new-game-button"]');
    if (await newGameBtn.isVisible()) {
      await newGameBtn.click();
    }
  });

  test('renders zero-text UI, stones, and snail character', async ({ page }) => {
    const container = page.locator('[data-testid="snail-game-container"]');
    await expect(container).toBeVisible();

    const tile0 = page.locator('[data-testid="tile-0"]');
    await expect(tile0).toBeVisible();

    const snail = page.locator('[data-testid="snail-actor"]');
    await expect(snail).toBeVisible();
  });

  test('single step discrete tap advances snail forward', async ({ page }) => {
    const tile1 = page.locator('[data-testid="tile-1"]');
    await tile1.click();

    await page.waitForTimeout(1000);

    const snail = page.locator('[data-testid="snail-actor"]');
    await expect(snail).toBeVisible();

    // Tile 0 should now have dew trail
    const tile0 = page.locator('[data-testid="tile-0"]');
    await expect(tile0.locator('radialGradient#dewGradient')).toBeAttached();
  });

  test('allows snail to go backward to an earlier stone', async ({ page }) => {
    // 1. Advance to tile 2
    const tile2 = page.locator('[data-testid="tile-2"]');
    await tile2.click();
    await page.waitForTimeout(2000);

    // 2. Click backward to tile 0
    const tile0 = page.locator('[data-testid="tile-0"]');
    await tile0.click();
    await page.waitForTimeout(2000);

    const snail = page.locator('[data-testid="snail-actor"]');
    await expect(snail).toBeVisible();
  });

  test('higher levels have longer paths and dead-end intersection branches', async ({ page }) => {
    // Complete Level 1 (final stone is tile-5 for level 1)
    const finishTileLvl1 = page.locator('[data-testid="tile-5"]');
    await finishTileLvl1.click();

    // Wait for crawl + munch + crossfade transition (~6.5s)
    await page.waitForTimeout(7500);

    // Now in Level 2: check that stones count increased (main trunk + dead end branch)
    // Level 2 has 7 main stones + 1 dead-end branch stone = 8 stones total (ids 0 to 7)
    const deadEndTile = page.locator('[data-testid="tile-7"]');
    await expect(deadEndTile).toBeVisible();

    // Toddler can explore into the dead end branch
    await deadEndTile.click();
    await page.waitForTimeout(2000);

    // And toddler can crawl back out of the dead end to the main trunk
    const mainStone = page.locator('[data-testid="tile-2"]');
    await mainStone.click();
    await page.waitForTimeout(2000);

    const snail = page.locator('[data-testid="snail-actor"]');
    await expect(snail).toBeVisible();
  });
});
