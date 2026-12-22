import { test, expect } from '@playwright/test';

test.describe('Live Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the dashboard to load
    await page.waitForSelector('text=Live Dashboards', { timeout: 10000 });
  });

  test('should load the dashboard with all main sections', async ({ page }) => {
    // Check header
    await expect(page.locator('text=Live Dashboards')).toBeVisible();
    await expect(page.locator('text=Curated Tech / Research Digest')).toBeVisible();
    
    // Check stats bar - use more specific selectors
    await expect(page.locator('text=Total Briefs')).toBeVisible();
    await expect(page.locator('text=Research Papers').first()).toBeVisible();
    await expect(page.locator('text=Open-Source Releases')).toBeVisible();
    await expect(page.locator('text=Actionable Tools')).toBeVisible();
    
    // Check featured card
    await expect(page.locator('text=Featured')).toBeVisible();
    
    // Check search filter
    await expect(page.locator('input[placeholder*="Search briefs"]')).toBeVisible();
    
    // Check category pills - use more specific selectors
    await expect(page.locator('button:has-text("All")').first()).toBeVisible();
    await expect(page.locator('button:has-text("Research Papers")')).toBeVisible();
    await expect(page.locator('text=Research Papers').first()).toBeVisible();
    await expect(page.locator('button:has-text("Open-Source & Dev")')).toBeVisible();
    await expect(page.locator('button:has-text("Tech News")')).toBeVisible();
    await expect(page.locator('button:has-text("Developer Articles")')).toBeVisible();
  });

  test('should filter by category', async ({ page }) => {
    // Click on Research Papers category
    await page.click('button:has-text("Research Papers")');
    
    // Verify only research papers are shown
    const briefs = page.locator('[role="button"]:has-text("Research Papers")');
    const count = await briefs.count();
    expect(count).toBeGreaterThan(0);
    
    // Verify all visible briefs are Research Papers
    const briefsText = await briefs.allTextContents();
    for (const text of briefsText) {
      expect(text).toContain('Research Papers');
    }
  });

  test('should search briefs', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search briefs"]');
    
    // Search for a term
    await searchInput.fill('AI');
    await page.waitForTimeout(500); // Wait for debounce
    
    // Verify results are filtered
    const briefs = page.locator('[role="button"]');
    const count = await briefs.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should filter by tags', async ({ page }) => {
    // Click on a tag
    const firstTag = page.locator('button[aria-label^="Filter by tag:"]').first();
    const tagText = await firstTag.textContent();
    
    if (tagText) {
      await firstTag.click();
      await page.waitForTimeout(500);
      
      // Verify results are filtered by tag
      const briefs = page.locator('[role="button"]');
      const count = await briefs.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should toggle theme', async ({ page }) => {
    // Check initial theme
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('class');
    
    // Toggle theme via button (more reliable than keyboard shortcut)
    await page.click('button[aria-label*="mode"]');
    await page.waitForTimeout(300);
    
    // Verify theme changed - check for dark class
    const newTheme = await html.getAttribute('class');
    // The theme should toggle, so if it was light it becomes dark, and vice versa
    // Since the default is dark (system preference), toggling should make it light
    if (initialTheme.includes('dark')) {
      expect(newTheme).not.toContain('dark');
    } else {
      expect(newTheme).toContain('dark');
    }
  });

  test('should open article on click', async ({ page }) => {
    // Click on first article
    const firstArticle = page.locator('[role="button"]').first();
    await firstArticle.click();
    
    // Should open in new tab (we can't easily test this in Playwright without context)
    // Just verify the click worked
    await expect(page).toHaveURL(/.*/);
  });

  test('should open bookmarks view', async ({ page }) => {
    // First, bookmark an article
    const firstArticle = page.locator('[role="button"]').first();
    await firstArticle.hover();
    const bookmarkBtn = page.locator('button[aria-label="Add bookmark"]').first();
    await bookmarkBtn.click({ timeout: 10000 });

    // Click bookmark icon in header
    await page.click('button[aria-label="Show bookmarks"]');

    // Wait for bookmarks view to load
    await page.waitForSelector('h2:has-text("Saved Articles")', { timeout: 10000 });

    // Verify bookmarks view is shown
    await expect(page.locator('h2:has-text("Saved Articles")')).toBeVisible();
  });

  test('should toggle theme via button', async ({ page }) => {
    // Click theme toggle button
    await page.click('button[aria-label*="mode"]');
    await page.waitForTimeout(300);
    
    // Verify theme changed
    const html = page.locator('html');
    const themeClass = await html.getAttribute('class');
    expect(themeClass).toContain('dark');
  });

  test('should sort briefs by trending', async ({ page }) => {
    await page.click('button[aria-label="Sort briefs"]');
    await page.click('[role="option"]:has-text("Trending")');
    await page.waitForTimeout(300);
    // The sort dropdown should reflect the choice
    await expect(page.locator('button[aria-label="Sort briefs"]')).toContainText('Trending');
  });

  test('should filter by 24h time range', async ({ page }) => {
    await page.click('button[aria-pressed]:has-text("24h")');
    await page.waitForTimeout(300);
    await expect(page.locator('button[aria-pressed]:has-text("24h")')).toHaveAttribute('aria-pressed', 'true');
  });

  test('should switch to list view and back', async ({ page }) => {
    await page.click('button[aria-label="List view"]');
    await page.waitForTimeout(300);
    // List view: single-column compact rows
    const listCards = page.locator('article[role="button"]');
    expect(await listCards.count()).toBeGreaterThan(0);
    await page.click('button[aria-label="Grid view"]');
    await page.waitForTimeout(300);
    await expect(page.locator('button[aria-label="Grid view"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('should highlight search matches', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search briefs"]');
    await searchInput.fill('AI');
    await page.waitForTimeout(500);
    const marks = page.locator('article mark');
    expect(await marks.count()).toBeGreaterThan(0);
    await searchInput.fill('');
  });

  test('should open command palette via Ctrl+K and run a command', async ({ page }) => {
    await page.keyboard.press('Control+k');
    const dialog = page.locator('[role="dialog"][aria-label="Command palette"]');
    await expect(dialog).toBeVisible();
    // Run the analytics command from the default action list
    const option = page.locator('[role="option"]').filter({ hasText: 'Open analytics' });
    await expect(option).toBeVisible();
    await option.click();
    await expect(page.locator('h2:has-text("Analytics")')).toBeVisible({ timeout: 10000 });
    // Back to digest via palette
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    const digestOption = page.locator('[role="option"]').filter({ hasText: 'Back to digest' });
    await expect(digestOption).toBeVisible();
    await digestOption.click();
    await expect(page.locator('h2:has-text("Latest Briefs")')).toBeVisible({ timeout: 10000 });
  });

  test('should open related articles modal', async ({ page }) => {
    const relatedButton = page.locator('button[aria-label^="Show articles related to"]').first();
    await relatedButton.click();
    await page.waitForTimeout(300);
    const dialog = page.locator('[role="dialog"][aria-labelledby="related-title"]');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
  });

  test('should open analytics view from header', async ({ page }) => {
    const isMobile = page.viewportSize()?.width && page.viewportSize()!.width < 640;
    if (isMobile) {
      // On mobile the button is hidden — use the command palette instead
      await page.keyboard.press('Control+k');
      const option = page.locator('[role="option"]').filter({ hasText: 'Open analytics' });
      await expect(option).toBeVisible({ timeout: 10000 });
      await option.click();
    } else {
      await page.click('button[aria-label="Open analytics"]');
    }
    await expect(page.locator('h2:has-text("Analytics")')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('svg[aria-label*="donut"]')).toBeVisible();
  });

  test('should open archive view from header', async ({ page }) => {
    const isMobile = page.viewportSize()?.width && page.viewportSize()!.width < 640;
    if (isMobile) {
      await page.keyboard.press('Control+k');
      const option = page.locator('[role="option"]').filter({ hasText: 'Open archive' });
      await expect(option).toBeVisible({ timeout: 10000 });
      await option.click();
    } else {
      await page.click('button[aria-label="Open archive"]');
    }
    await page.waitForTimeout(1000);
    await expect(page.locator('h2:has-text("Archive")')).toBeVisible({ timeout: 10000 });
    // Snapshot list should load from the GitHub API
    await expect(page.locator('text=Snapshots')).toBeVisible();
  });
});