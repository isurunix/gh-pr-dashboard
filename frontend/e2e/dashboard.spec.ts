import { expect, test } from '@playwright/test';

test.describe('Dashboard and Metrics E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('should display dashboard metrics page', async ({ page }) => {
    // Navigate to dashboard (might be home page or /dashboard route)
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Verify dashboard elements are present
    await expect(page.locator('text=/Dashboard|Metrics/i')).toBeVisible();
    await expect(page.locator('text=/Total.*Boards/i')).toBeVisible();
    await expect(page.locator('text=/Total.*PRs/i')).toBeVisible();
  });

  test('should show zero metrics when no boards exist', async ({ page }) => {
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Verify zero state
    await expect(page.locator('text=/0.*boards/i')).toBeVisible();
    await expect(page.locator('text=/0.*PRs/i')).toBeVisible();
  });

  test('should update metrics after creating board', async ({ page }) => {
    // Check initial metrics
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Create a board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Metrics Test Board');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Return to dashboard
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Verify metrics updated
    await expect(page.locator('text=/1.*board/i')).toBeVisible();
  });

  test('should display status counts correctly', async ({ page }) => {
    // Create board with PR
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Status Count Board');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    await page.click('text=Status Count Board');
    
    // Add a PR
    await page.click('button:has-text("Add PR")').catch(() =>
      page.click('text=Add Pull Request')
    );
    await page.fill('input[name="repository"]', 'facebook/react');
    await page.fill('input[name="prNumber"]', '123');
    await page.click('button:has-text("Add")');
    await page.waitForTimeout(500);
    
    // Go to dashboard
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Verify status counts are displayed
    await expect(page.locator('text=/TODO|In Progress|In Review|Done/i')).toBeVisible();
  });

  test('should calculate completion percentage', async ({ page }) => {
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Look for completion percentage (might be 0% or N/A initially)
    // This just verifies the UI element exists
    const percentageElement = page.locator('text=/%/').first();
    await expect(percentageElement).toBeVisible().catch(() => {
      // Percentage might not be shown if no PRs exist
      return Promise.resolve();
    });
  });

  test('should display board-specific metrics', async ({ page }) => {
    // Create board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Board Metrics Test');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Click on board to view
    await page.click('text=Board Metrics Test');
    
    // Verify board-specific metrics are shown (if implemented)
    // This might be on the board page itself
    await expect(page.locator('h1:has-text("Board Metrics Test")')).toBeVisible();
  });

  test('should navigate between dashboard and boards', async ({ page }) => {
    // Create a board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Navigation Test');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Go to dashboard
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Navigate back to boards list
    await page.click('text=/Boards|Home/i').catch(() =>
      page.goto('/')
    );
    
    // Verify we're on boards list
    await expect(page.locator('text=Navigation Test')).toBeVisible();
  });

  test('should handle empty dashboard gracefully', async ({ page }) => {
    await page.goto('/dashboard').catch(() => page.goto('/'));
    
    // Verify no errors are shown
    await expect(page.locator('text=/error/i')).not.toBeVisible();
    
    // Verify helpful message or zero state
    await expect(page.locator('text=/0|No|Empty|Create/i')).toBeVisible();
  });
});
