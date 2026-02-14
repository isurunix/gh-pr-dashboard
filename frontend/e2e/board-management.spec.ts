import { expect, test } from '@playwright/test';

test.describe('Board Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Start from home page
    await page.goto('/');
    
    // Clear localStorage to start fresh
    await page.evaluate(() => localStorage.clear());
  });

  test('should create a new board', async ({ page }) => {
    // Click "New Board" button
    await page.click('text=New Board');
    
    // Fill in board details
    await page.fill('input[name="name"]', 'Test Board E2E');
    await page.fill('textarea[name="description"]', 'E2E test board description');
    await page.fill('input[name="color"]', '#3B82F6');
    
    // Submit form
    await page.click('button:has-text("Create Board")');
    
    // Wait for navigation and verify board appears in list
    await expect(page.locator('text=Test Board E2E')).toBeVisible();
    await expect(page.locator('text=E2E test board description')).toBeVisible();
  });

  test('should edit an existing board', async ({ page }) => {
    // First create a board
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Board to Edit');
    await page.fill('textarea[name="description"]', 'Original description');
    await page.click('button:has-text("Create Board")');
    await expect(page.locator('text=Board to Edit')).toBeVisible();
    
    // Click on board to view it
    await page.click('text=Board to Edit');
    
    // Open edit modal (look for edit button/icon)
    await page.click('[aria-label="Edit board"]').catch(() => 
      page.click('button:has-text("Edit")')
    );
    
    // Update board name
    await page.fill('input[name="name"]', 'Updated Board Name');
    await page.fill('textarea[name="description"]', 'Updated description');
    
    // Save changes
    await page.click('button:has-text("Update")');
    
    // Verify updates
    await expect(page.locator('text=Updated Board Name')).toBeVisible();
    await expect(page.locator('text=Updated description')).toBeVisible();
  });

  test('should delete a board', async ({ page }) => {
    // Create a board to delete
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Board to Delete');
    await page.click('button:has-text("Create Board")');
    await expect(page.locator('text=Board to Delete')).toBeVisible();
    
    // Click on board
    await page.click('text=Board to Delete');
    
    // Open delete confirmation
    await page.click('[aria-label="Delete board"]').catch(() => 
      page.click('button:has-text("Delete")')
    );
    
    // Confirm deletion
    await page.click('button:has-text("Confirm")').catch(() =>
      page.click('button:has-text("Delete")')
    );
    
    // Verify board no longer exists
    await expect(page.locator('text=Board to Delete')).not.toBeVisible();
  });

  test('should display validation errors for invalid board creation', async ({ page }) => {
    // Click "New Board"
    await page.click('text=New Board');
    
    // Try to submit without name
    await page.click('button:has-text("Create Board")');
    
    // Verify error message appears
    await expect(page.locator('text=/.*required.*/i')).toBeVisible();
  });

  test('should navigate between boards', async ({ page }) => {
    // Create two boards
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Board One');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    await page.goto('/');
    await page.click('text=New Board');
    await page.fill('input[name="name"]', 'Board Two');
    await page.click('button:has-text("Create Board")');
    await page.waitForTimeout(500);
    
    // Navigate to Board One
    await page.goto('/');
    await page.click('text=Board One');
    await expect(page).toHaveURL(/\/boards\/\d+/);
    await expect(page.locator('h1:has-text("Board One")')).toBeVisible();
    
    // Navigate to Board Two
    await page.goto('/');
    await page.click('text=Board Two');
    await expect(page).toHaveURL(/\/boards\/\d+/);
    await expect(page.locator('h1:has-text("Board Two")')).toBeVisible();
  });
});
