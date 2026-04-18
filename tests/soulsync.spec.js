import { test, expect } from '@playwright/test';

test.describe('Soul-Sync e2e flow', () => {
    test.beforeEach(async ({ page }) => {
        // Mock login or perform actual login if test users exist
        await page.goto('/login');
        // If we have a test user:
        // await page.fill('input[name="emailOrId"]', 'IT21000000');
        // await page.fill('input[name="password"]', 'password123');
        // await page.click('button[type="submit"]');
        // await expect(page).toHaveURL('/');
    });

    test('User can navigate to Soul-Sync Hub', async ({ page }) => {
        await page.goto('/');
        // Assuming there is a Nav link
        const hubLink = page.locator('a[href="/soulsync"]');
        await expect(hubLink).toBeVisible();
        await hubLink.click();
        await expect(page).toHaveURL('/soulsync');
        await expect(page.locator('h1')).toContainText('Soul-Sync');
    });

    test('User can use Discovery Feed (Swipe)', async ({ page }) => {
        await page.goto('/soulsync/discover');
        
        // Wait for cards to load
        const card = page.locator('.cursor-grab').first();
        await expect(card).toBeVisible();

        // Check for Like/Pass buttons
        const likeBtn = page.locator('button[title="Like"]');
        const passBtn = page.locator('button[title="Pass"]');
        await expect(likeBtn).toBeVisible();
        await expect(passBtn).toBeVisible();

        // Perform a like action
        await likeBtn.click();
        
        // Check for toast notification (SoulSyncToast)
        await expect(page.locator('.theme-soulsync')).toContainText(/Connection request sent|mutual connection/);
    });

    test('User can manage Connections', async ({ page }) => {
        await page.goto('/soulsync/connections');
        
        // Check for tabs
        const mutualTab = page.locator('button:has-text("Mutual")');
        const pendingTab = page.locator('button:has-text("Requests")');
        await expect(mutualTab).toBeVisible();
        await expect(pendingTab).toBeVisible();

        // Check if any connections listed
        // This depends on seed data, but we can at least check the UI structure
        await expect(page.locator('h1')).toContainText('Relations');
    });

    test('User can access Nexia AI', async ({ page }) => {
        await page.goto('/soulsync/nexia');
        await expect(page.locator('h1')).toContainText('Nexia');
        
        const input = page.locator('textarea[placeholder*="Ask Nexia"]');
        await expect(input).toBeVisible();
        await input.fill('Hello Nexia');
        await page.keyboard.press('Enter');
        
        // Expect a response (mocked or real)
        await expect(page.locator('.theme-soulsync')).toContainText(/Nexia|AI/i);
    });
});
