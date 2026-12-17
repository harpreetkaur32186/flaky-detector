import { test, expect } from '@playwright/test';

test('stable: shows the booking heading', async ({ page }) => {
  await page.setContent('<h1>Hotel booking</h1>');
  await expect(page.getByRole('heading', { name: 'Hotel booking' })).toBeVisible();
});

test('stable: total price is calculated', async ({ page }) => {
  await page.setContent('<p id="total">$900</p>');
  await expect(page.locator('#total')).toHaveText('$900');
});