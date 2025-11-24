import { expect, test } from '@playwright/test';

test.describe('Export/Import E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('should export board data', async ({ page }) => {
    // Create a board first
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Export Test Board');
    await page.fill('textarea[name="description"]', 'Board for export testing');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Navigate to settings or export page
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Look for export button
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Export")').catch(() =>
      page.click('text=/Export.*Boards/i')
    );
    
    // Verify download started
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/board.*\.json/i);
    
    // Optionally verify file content
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
  });

  test('should import board data', async ({ page }) => {
    // Navigate to settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Create test import data
    const testBoardData = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      boards: [
        {
          name: 'Imported Board',
          description: 'Test imported board',
          color: '#10B981',
          position: 0,
          pullRequests: []
        }
      ]
    };
    
    // Create a file-like object (note: actual file upload testing may need adjustment)
    await page.setInputFiles('input[type="file"]', {
      name: 'test-import.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(testBoardData))
    }).catch(async () => {
      // Alternative: look for import textarea/input
      const importInput = page.locator('textarea[name="importData"]');
      if (await importInput.isVisible()) {
        await importInput.fill(JSON.stringify(testBoardData));
      }
    });
    
    // Click import button
    await page.click('button:has-text("Import")');
    await page.waitForTimeout(1000);
    
    // Verify success message
    await expect(page.locator('text=/imported|success/i')).toBeVisible();
    
    // Close modal and verify board appears
    await page.keyboard.press('Escape');
    await page.goto('/');
    await expect(page.locator('text=Imported Board')).toBeVisible();
  });

  test('should validate import data format', async ({ page }) => {
    // Navigate to settings
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Try to import invalid JSON
    const invalidData = '{ invalid json }';
    
    await page.setInputFiles('input[type="file"]', {
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from(invalidData)
    }).catch(async () => {
      const importInput = page.locator('textarea[name="importData"]');
      if (await importInput.isVisible()) {
        await importInput.fill(invalidData);
      }
    });
    
    // Try to import
    await page.click('button:has-text("Import")');
    
    // Verify error message
    await expect(page.locator('text=/invalid|error/i')).toBeVisible();
  });

  test('should handle import with overwrite option', async ({ page }) => {
    // Create existing board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Existing Board');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Navigate to import
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Import data with same board name
    const importData = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      boards: [
        {
          name: 'Existing Board',
          description: 'Updated description',
          color: '#EF4444',
          position: 0,
          pullRequests: []
        }
      ]
    };
    
    // Check overwrite option if available
    const overwriteCheckbox = page.locator('input[type="checkbox"][name="overwriteExisting"]');
    if (await overwriteCheckbox.isVisible()) {
      await overwriteCheckbox.check();
    }
    
    await page.setInputFiles('input[type="file"]', {
      name: 'overwrite.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(importData))
    }).catch(async () => {
      const importInput = page.locator('textarea[name="importData"]');
      if (await importInput.isVisible()) {
        await importInput.fill(JSON.stringify(importData));
      }
    });
    
    await page.click('button:has-text("Import")');
    await page.waitForTimeout(1000);
    
    // Verify import completed
    await expect(page.locator('text=/imported|success/i')).toBeVisible();
  });

  test('should export specific board', async ({ page }) => {
    // Create a board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Specific Export Board');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Navigate to the board
    await page.click('text=Specific Export Board');
    
    // Look for export button on board page
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("Export")').catch(() =>
      page.click('[aria-label="Export board"]')
    );
    
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
  });

  test('should display import warnings for duplicate PRs', async ({ page }) => {
    // Navigate to import
    await page.click('[aria-label="Settings"]').catch(() =>
      page.click('button:has-text("Settings")')
    );
    
    // Import data with duplicate PRs
    const importData = {
      exportedAt: new Date().toISOString(),
      version: '1.0',
      boards: [
        {
          name: 'Board with Duplicates',
          description: 'Testing duplicate PR handling',
          color: '#10B981',
          position: 0,
          pullRequests: [
            { repository: 'facebook/react', prNumber: 123, boardStatus: 'TODO', displayOrder: 0 },
            { repository: 'facebook/react', prNumber: 123, boardStatus: 'IN_PROGRESS', displayOrder: 1 }
          ]
        }
      ]
    };
    
    await page.setInputFiles('input[type="file"]', {
      name: 'duplicates.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(importData))
    }).catch(async () => {
      const importInput = page.locator('textarea[name="importData"]');
      if (await importInput.isVisible()) {
        await importInput.fill(JSON.stringify(importData));
      }
    });
    
    await page.click('button:has-text("Import")');
    await page.waitForTimeout(1000);
    
    // Verify warning message about duplicates
    await expect(page.locator('text=/warning|duplicate/i')).toBeVisible();
  });
});
