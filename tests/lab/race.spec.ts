import { test, expect } from '@playwright/test';

test('flaky race: two updates finish in random order', async ({ page }) => {
  await page.setContent(`
    <p id="status">Loading</p>
    <script>
      const el = document.getElementById('status');
      setTimeout(() => { el.textContent = 'Confirmed'; }, Math.random() * 300);
      setTimeout(() => { el.textContent = 'Pending'; }, Math.random() * 300);
    </script>`);
  await page.waitForTimeout(400); // both updates have finished by now
  await expect(page.locator('#status')).toHaveText('Confirmed', { timeout: 1000 });
});