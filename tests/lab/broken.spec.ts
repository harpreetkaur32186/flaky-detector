import { test, expect } from '@playwright/test';

test('broken: price is wrong every time', async ({ page }) => {
  await page.setContent('<p id="price">$450</p>');
  await expect(page.locator('#price')).toHaveText('$500');
});