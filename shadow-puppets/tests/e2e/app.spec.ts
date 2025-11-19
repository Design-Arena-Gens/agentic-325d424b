import { test, expect } from '@playwright/test';

test.describe('Shadow Puppets Theater', () => {
  test('loads main interface and canvas', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Light & Shadow Simulation/i })).toBeVisible();
    await expect(page.getByText(/Bone Hierarchy/i)).toBeVisible();
    const canvas = page.locator('canvas');
    await expect(canvas.nth(0)).toBeVisible();
  });

  test('exposes FK and IK controls with accessible states', async ({ page }) => {
    await page.goto('/');
    const fkButton = page.locator('[data-mode="FK"]');
    const ikButton = page.locator('[data-mode="IK"]');
    await expect(fkButton).toHaveAttribute('aria-pressed', 'true');
    await expect(ikButton).toHaveAttribute('aria-pressed', 'false');
  });
});
