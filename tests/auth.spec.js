const { test, expect } = require('@playwright/test');

test('Load Login Page', async ({ page }) => {
    // Update to the URL where your frontend is running
    await page.goto('http://localhost:5173/login');

    // Verify that the title is correct
    await expect(page).toHaveTitle(/Vite \+ React/);

    // Verify heading
    const heading = await page.textContent('h2');
    expect(heading).toContain('Welcome Back');
});
