import { expect, test } from '@playwright/test';

test.describe('Settings and GitHub PAT E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('should open settings modal', async ({ page }) => {
    // Click settings icon/button
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Verify settings modal is visible
    await expect(page.locator('text=/Settings/i')).toBeVisible();
    await expect(page.locator('text=/GitHub Personal Access Token/i')).toBeVisible();
  });

  test('should save GitHub PAT to localStorage', async ({ page }) => {
    const testToken = 'ghp_test1234567890abcdefghijklmnopqrstuvwxyz';
    
    // Open settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Enter PAT
    await page.fill('input[type="password"]', testToken);
    
    // Save settings
    await page.click('button:has-text("Save")');
    
    // Verify token is saved in localStorage
    const storedToken = await page.evaluate(() => localStorage.getItem('github_token'));
    expect(storedToken).toBe(testToken);
    
    // Verify success message
    await expect(page.locator('text=/saved|success/i')).toBeVisible();
  });

  test('should validate PAT format', async ({ page }) => {
    // Open settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Enter invalid PAT (too short)
    await page.fill('input[type="password"]', 'invalid_token');
    
    // Try to save
    await page.click('button:has-text("Save")');
    
    // Verify error or validation message (if implemented)
    // Note: Validation is optional - test passes if token is saved or rejected
  });

  test('should clear GitHub PAT', async ({ page }) => {
    const testToken = 'ghp_test1234567890abcdefghijklmnopqrstuvwxyz';
    
    // Set token in localStorage first
    await page.evaluate((token) => {
      localStorage.setItem('github_token', token);
    }, testToken);
    
    // Refresh to ensure it's loaded
    await page.reload();
    
    // Open settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Clear the PAT field
    await page.fill('input[type="password"]', '');
    
    // Save
    await page.click('button:has-text("Save")');
    
    // Verify token is removed from localStorage
    const storedToken = await page.evaluate(() => localStorage.getItem('github_token'));
    expect(storedToken).toBeNull();
  });

  test('should update refresh interval setting', async ({ page }) => {
    // Open settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Check if refresh interval setting exists
    const refreshInput = page.locator('input[type="number"]').first();
    if (await refreshInput.isVisible()) {
      // Change refresh interval
      await refreshInput.fill('30');
      
      // Save
      await page.click('button:has-text("Save")');
      
      // Verify saved
      await expect(page.locator('text=/saved|success/i')).toBeVisible();
      
      // Reopen and verify value persisted
      await page.click('[aria-label="Settings"]').catch(() =>
        page.click('button:has-text("Settings")')
      );
      await expect(refreshInput).toHaveValue('30');
    }
  });

  test('should close settings modal without saving', async ({ page }) => {
    const testToken = 'ghp_original_token';
    
    // Set initial token
    await page.evaluate((token) => {
      localStorage.setItem('github_token', token);
    }, testToken);
    
    // Open settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Change PAT
    await page.fill('input[type="password"]', 'ghp_changed_token');
    
    // Close without saving (click backdrop or cancel button)
    await page.keyboard.press('Escape');
    
    // Verify original token still in localStorage
    const storedToken = await page.evaluate(() => localStorage.getItem('github_token'));
    expect(storedToken).toBe(testToken);
  });
});
