import { test, expect, type Page } from '@playwright/test';

/**
 * Navigate to a view via the sidebar. On desktop (>= 1024px) the sidebar is a
 * collapsed icon rail that expands on hover; on smaller viewports it opens
 * as a drawer behind the header hamburger button.
 */
async function openViewFromSidebar(page: Page, label: string) {
  const width = page.viewportSize()?.width ?? 1280;
  if (width < 1024) {
    await page.click('button[aria-label="Open navigation menu"]');
    const drawer = page.locator('[role="dialog"][aria-label="Navigation menu"]');
    // The panel slides in via translate-x-0 when open
    await expect(drawer).toHaveClass(/translate-x-0/);
    await drawer.locator('nav button').filter({ hasText: label }).click();
  } else {
    const sidebar = page.locator('aside[aria-label="Sidebar"]');
    // Hover to expand the collapsed rail into its overlay panel, then click.
    // The expanded panel's buttons are targeted by text — the rail buttons
    // (icon-only, aria-label'd) sit underneath the overlay panel.
    await sidebar.hover();
    await sidebar.locator('nav button').filter({ hasText: label }).click();
  }
}

test.describe('Personal Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=Live Dashboards', { timeout: 10000 });
  });

  test('should land on the personal dashboard by default', async ({ page }) => {
    const view = page.locator('section[aria-labelledby="personal-heading"]');
    // Greeting card with the profile name and live clock
    await expect(view.locator('h2:has-text("JoeLim")')).toBeVisible({ timeout: 10000 });
    await expect(view.locator('time[datetime]')).toBeVisible();
    // Dashboard summary tiles
    await expect(view.locator('text=Briefs tracked')).toBeVisible();
    await expect(view.locator('text=Learnings logged')).toBeVisible();
    // Learnings input should be present
    await expect(view.locator('#new-learning')).toBeVisible();
  });

  test('should log a learning from the personal dashboard', async ({ page }) => {
    const input = page.locator('#new-learning');
    await input.fill('E2E: learned how to test with Playwright');
    await page.click('button:has-text("Add")');
    await expect(page.locator('li:has-text("E2E: learned how to test with Playwright")')).toBeVisible({ timeout: 10000 });
    // Remove it again to keep localStorage clean
    await page.click('li:has-text("E2E: learned how to test with Playwright") button[aria-label^="Remove learning:"]');
    await expect(page.locator('li:has-text("E2E: learned how to test with Playwright")')).not.toBeVisible();
  });

  test('should show personal widgets on the dashboard', async ({ page }) => {
    const view = page.locator('section[aria-labelledby="personal-heading"]');
    // All six widgets render
    await expect(view.locator('text=[ DAILY_GOALS ]')).toBeVisible();
    await expect(view.locator('text=[ FOCUS_TIMER ]')).toBeVisible();
    await expect(view.locator('text=[ HABIT_TRACKER ]')).toBeVisible();
    await expect(view.locator('text=[ COUNTDOWNS ]')).toBeVisible();
    await expect(view.locator('text=[ WORLD_CLOCKS ]')).toBeVisible();
    // GitHub contribution heatmap (public API; may be slow — generous timeout)
    await expect(view.locator('text=[ GITHUB_ACTIVITY ]')).toBeVisible({ timeout: 15000 });
  });

  test('should add and complete a daily goal', async ({ page }) => {
    const input = page.locator('#new-goal');
    await input.fill('E2E: finish the goal widget');
    await page.click('button[aria-label="Add goal"]');
    await expect(page.locator('text=E2E: finish the goal widget')).toBeVisible();
    await page.click('button[aria-label^="Mark \\"E2E: finish the goal widget\\" as done"]');
    await expect(page.locator('text=1/1 complete')).toBeVisible();
    // Clean up
    await page.click('button[aria-label^="Remove goal:"]');
    await expect(page.locator('text=E2E: finish the goal widget')).not.toBeVisible();
  });
});

test.describe('Live Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the dashboard to load
    await page.waitForSelector('text=Live Dashboards', { timeout: 10000 });
    // The app now lands on the personal dashboard; most tests exercise the
    // digest view, so navigate there up front.
    await openViewFromSidebar(page, 'Digest');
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
    await expect(page.locator('section[aria-labelledby="featured-heading"]')).toBeVisible();

    // Check the AI-in-fields section
    await expect(page.locator('section[aria-labelledby="field-news-heading"]')).toBeVisible();
  });

  test('should show AI-in-fields news with summaries and source links', async ({ page }) => {
    const section = page.locator('section[aria-labelledby="field-news-heading"]');
    await expect(section).toBeVisible({ timeout: 10000 });
    // At least one field card should render with a summary and a link
    const cards = section.locator('article');
    expect(await cards.count()).toBeGreaterThan(0);
    await expect(cards.first().locator('p')).toBeVisible();
    await expect(cards.first().locator('a:has-text("Read the source")')).toBeVisible();
  });

  test('should always render the dark synthwave theme', async ({ page }) => {
    // The app is dark-only: <html> must carry .dark and the synthwave palette
    const html = page.locator('html');
    await expect(html).toHaveClass(/dark/, { timeout: 10000 });
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(10, 5, 20)');
    // No theme toggle button should exist anymore (match on "theme"/"dark mode"/
    // "light mode" — a bare "mode" substring would hit "model" in article titles)
    await expect(page.locator('button[aria-label*="theme" i]')).toHaveCount(0);
    await expect(page.locator('button[aria-label*="dark mode" i]')).toHaveCount(0);
    await expect(page.locator('button[aria-label*="light mode" i]')).toHaveCount(0);
  });

  test('should open bookmarks view', async ({ page }) => {
    // Click bookmark icon in header
    await page.click('button[aria-label="Show bookmarks"]');

    // The bookmarks view renders (empty state when nothing is saved)
    await expect(page.locator('h3:has-text("No bookmarks yet")')).toBeVisible({ timeout: 10000 });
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
    // Digest shows the daily summary card
    await expect(page.locator('section[aria-labelledby="daily-summary-heading"]')).toBeVisible({ timeout: 10000 });
  });

  test('should open analytics view from sidebar', async ({ page }) => {
    await openViewFromSidebar(page, 'Analytics');
    await expect(page.locator('h2:has-text("Analytics")')).toBeVisible({ timeout: 10000 });
    // Radar chart replaces the old donut
    await expect(page.locator('svg[aria-label*="radar"]')).toBeVisible();
    // HUD panels with terminal-style titles
    await expect(page.locator('h3:has-text("[ CATEGORY_DIST ]")')).toBeVisible();
    await expect(page.locator('h3:has-text("[ ACTIVITY_14D ]")')).toBeVisible();
  });

  test('should open archive view from sidebar', async ({ page }) => {
    await openViewFromSidebar(page, 'Archive');
    await page.waitForTimeout(1000);
    await expect(page.locator('h2:has-text("Archive")')).toBeVisible({ timeout: 10000 });
    // Snapshot list should load from the GitHub API
    await expect(page.locator('h3:has-text("Snapshots")')).toBeVisible();
  });

  test('should open top skills & MCP view from sidebar', async ({ page }) => {
    await openViewFromSidebar(page, 'Top Skills & MCP');
    await expect(page.locator('h2:has-text("Top Skills & MCP")')).toBeVisible({ timeout: 10000 });
    // Ranked list should render from data.json topTools
    await expect(page.locator('ol > li').first()).toBeVisible({ timeout: 10000 });
  });

  test('should open skill finder and search for godot', async ({ page }) => {
    await openViewFromSidebar(page, 'Skill Finder');
    await expect(page.locator('h2:has-text("Skill Finder")')).toBeVisible({ timeout: 10000 });

    // Search for godot and verify recommendations appears
    const search = page.locator('input[placeholder*="godot"]');
    await search.fill('godot');
    await expect(page.locator('h3:has-text("Godot")')).toBeVisible({ timeout: 10000 });
    // Recommended MCP server link should be present (prerequisite + recommended)
    await expect(page.locator('a[href="https://github.com/Coding-Solo/godot-mcp"]').first()).toBeVisible();
  });

  test('should open vibe coding guide with all sections', async ({ page }) => {
    await openViewFromSidebar(page, 'How to VibeCoding');
    await expect(page.locator('h2:has-text("How to VibeCoding")')).toBeVisible({ timeout: 10000 });
    // All five sections should render
    await expect(page.locator('h3:has-text("Before You Start")')).toBeVisible();
    await expect(page.locator('h3:has-text("What Prompts to Give")')).toBeVisible();
    await expect(page.locator('h3:has-text("How to Verify AI Code")')).toBeVisible();
    await expect(page.locator('h3:has-text("Common Pitfalls")')).toBeVisible();
    await expect(page.locator('h3:has-text("Tools & Workflow Setup")')).toBeVisible();
    // Prompt templates should be copyable
    await expect(page.locator('button[aria-label*="Copy Feature request"]')).toBeVisible();
  });

  test('should show the daily AI trending news summary on the digest', async ({ page }) => {
    // beforeEach already navigated to Digest
    const card = page.locator('section[aria-labelledby="daily-summary-heading"]');
    await expect(card).toBeVisible({ timeout: 10000 });
    await expect(card.locator('h2')).toContainText('AI Trending News');
    // Each item shows its source link under the summary
    await expect(card.locator('a:has-text("Read the source")').first()).toBeVisible();
  });

  test('should show auto-updated prompt resources on the vibe guide', async ({ page }) => {
    await openViewFromSidebar(page, 'How to VibeCoding');
    const section = page.locator('section[aria-labelledby="guide-prompt-resources"]');
    await expect(section).toBeVisible({ timeout: 10000 });
    await expect(section.locator('li a').first()).toBeVisible();
  });

  test('should show must-install prerequisites in the skill finder', async ({ page }) => {
    await openViewFromSidebar(page, 'Skill Finder');
    const search = page.locator('input[placeholder*="godot"]');
    await search.fill('godot');
    await expect(page.locator('h3:has-text("Godot")')).toBeVisible({ timeout: 10000 });
    // The amber "Install these first" box should render with prerequisite links
    await expect(page.locator('h4:has-text("Install these first")')).toBeVisible();
    await expect(page.locator('a[href="https://github.com/Coding-Solo/godot-mcp"]').first()).toBeVisible();
  });

  test('should collapse the desktop sidebar to an icon rail and expand on hover', async ({ page }) => {
    const width = page.viewportSize()?.width ?? 1280;
    test.skip(width < 1024, 'desktop-only behavior');
    const sidebar = page.locator('aside[aria-label="Sidebar"]');
    const main = page.locator('main');
    // Move the pointer off the sidebar first — beforeEach's navigation leaves it hovering
    await page.mouse.move(600, 300);
    // Collapsed rail: fixed width, no visible labels, main content starts right after it
    await expect(sidebar).toHaveClass(/w-\[4\.5rem\]/);
    const mainXBefore = await main.boundingBox();
    // Hover expands the nav into an overlay — the page layout must NOT shift
    await sidebar.hover();
    await expect(sidebar.locator('text=Skill Finder').first()).toBeVisible();
    const mainXAfter = await main.boundingBox();
    expect(mainXAfter!.x).toBe(mainXBefore!.x);
    // Mouse leave collapses it again
    await page.mouse.move(600, 300);
    await expect(sidebar.locator('text=Skill Finder').first()).not.toBeVisible();
  });
});

test.describe('Briefs browsing (restored)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?view=digest');
    await page.waitForSelector('section[aria-labelledby="briefs-heading"]', { timeout: 10000 });
  });

  test('should render the briefs grid with search and filters', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    await expect(grid.locator('h2')).toHaveText('Latest Briefs');
    // All briefs from data.json render (20 in the current dataset)
    const cards = grid.locator('article');
    expect(await cards.count()).toBeGreaterThan(0);
    // Search input with the / hint
    await expect(page.locator('#search')).toBeVisible();
  });

  test('should filter by search query', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    const allCount = await grid.locator('article').count();
    await page.fill('#search', 'zzzz-no-match-zzzz');
    // The empty state replaces the grid (no section heading while empty)
    await expect(page.locator('main')).toContainText('No briefs match your filters', { timeout: 5000 });
    await page.fill('#search', '');
    await expect(grid.locator('article')).toHaveCount(allCount, { timeout: 5000 });
  });

  test('should filter by category pill', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    await page.click('button[aria-pressed="false"]:has-text("Research Papers")');
    const count = await grid.locator('article').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(20);
  });

  test('should support ?category= deep links', async ({ page }) => {
    // beforeEach already loaded ?view=digest; now hit a category deep link
    await page.goto('/?category=research-papers');
    await page.waitForSelector('section[aria-labelledby="briefs-heading"]', { timeout: 10000 });
    await expect(page.locator('button[aria-pressed="true"]:has-text("Research Papers")')).toBeVisible();
  });

  test('should open the related-articles modal and close it with Escape', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    await grid.locator('button[aria-label*="Show articles related to"]').first().click();
    const modal = page.locator('[role="dialog"][aria-labelledby="related-title"]');
    await expect(modal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(modal).not.toBeVisible();
  });

  test('should navigate with j/k and open the focused brief with Enter', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('j');
    await expect(grid.locator('article.ring-2')).toHaveCount(1);
    await page.keyboard.press('k');
    await expect(grid.locator('article.ring-2')).toHaveCount(1);
    // Enter opens the focused brief in a new tab
    const popup = page.waitForEvent('popup', { timeout: 5000 });
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('Enter');
    const newPage = await popup;
    expect(newPage.url()).not.toBe(page.url());
    await newPage.close();
  });

  test('should focus the search input when / is pressed', async ({ page }) => {
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press('/');
    await expect(page.locator('#search')).toBeFocused();
  });
});

test.describe('Read tracking & unread filter', () => {
  test.beforeEach(async ({ page }) => {
    // Fresh profile: no briefs marked read
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('live-dashboard-read-brief-ids'));
    await page.goto('/?view=digest');
    await page.waitForSelector('section[aria-labelledby="briefs-heading"]', { timeout: 10000 });
  });

  test('should show the unread toggle with a live count', async ({ page }) => {
    const toggle = page.locator('button[aria-label*="Show unread only"]');
    await expect(toggle).toBeVisible();
    const label = await toggle.getAttribute('aria-label');
    expect(label).toMatch(/\(\d+ unread\)/);
  });

  test('should mark visible briefs read and hide them behind the unread filter', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    const toggle = page.locator('button[aria-label*="Show unread only"]');
    const markAll = page.locator('button[aria-label="Mark all visible briefs as read"]');

    await markAll.click();
    // Everything is read now: the button disappears and unread-only is empty
    await expect(markAll).toHaveCount(0, { timeout: 5000 });
    await toggle.click();
    // The empty state replaces the grid (no section heading while empty)
    await expect(page.locator('main')).toContainText('No briefs match your filters', { timeout: 5000 });
    // Toggle off: all briefs return, dimmed as read
    await toggle.click();
    const cards = grid.locator('article');
    expect(await cards.count()).toBeGreaterThan(0);
    expect(await grid.locator('article.opacity-75').count()).toBe(await cards.count());
  });

  test('should persist read state across reloads', async ({ page }) => {
    const grid = page.locator('section[aria-labelledby="briefs-heading"]');
    await page.locator('button[aria-label="Mark all visible briefs as read"]').click();
    await page.reload();
    await page.waitForSelector('section[aria-labelledby="briefs-heading"]', { timeout: 10000 });
    const cards = grid.locator('article');
    expect(await grid.locator('article.opacity-75').count()).toBe(await cards.count());
  });
});

test.describe('Backup & restore', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('section[aria-labelledby="personal-heading"]', { timeout: 10000 });
  });

  test('should export a personal-data backup file', async ({ page }) => {
    const card = page.locator('h3:has-text("Backup & Restore")').locator('..');
    const downloadPromise = page.waitForEvent('download', { timeout: 8000 });
    await card.locator('button', { hasText: 'Export' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^dashboard-backup-\d{4}-\d{2}-\d{2}\.json$/);
  });

  test('should restore a backup file and show the imported data', async ({ page }) => {
    // Seed a backup file with one learning
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        'live-dashboard-learnings': [
          { id: 'e2e-import', text: 'E2E imported learning', createdAt: new Date().toISOString() },
        ],
      },
    };
    const filePath = test.info().outputPath('backup.json');
    const fs = await import('node:fs');
    fs.writeFileSync(filePath, JSON.stringify(backup));

    const input = page.locator('input[aria-label="Restore from backup file"]');
    await input.setInputFiles(filePath);
    // The app reloads after a successful import
    await page.waitForSelector('section[aria-labelledby="personal-heading"]', { timeout: 10000 });
    await expect(page.locator('text=E2E imported learning')).toBeVisible({ timeout: 10000 });
  });

  test('should show an error for an invalid backup file', async ({ page }) => {
    const filePath = test.info().outputPath('bad.json');
    const fs = await import('node:fs');
    fs.writeFileSync(filePath, 'not json at all');
    const input = page.locator('input[aria-label="Restore from backup file"]');
    await input.setInputFiles(filePath);
    await expect(page.locator('text=/not a valid backup/i')).toBeVisible({ timeout: 5000 });
  });
});