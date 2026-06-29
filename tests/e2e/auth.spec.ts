import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/ToolHive/);
});

test('can navigate to login page', async ({ page }) => {
  await page.goto('/');
  const loginLink = page.getByRole('link', { name: 'Log In' });
  if (await loginLink.isVisible()) {
    await loginLink.click();
    await expect(page).toHaveURL(/.*login/);
  }
});
