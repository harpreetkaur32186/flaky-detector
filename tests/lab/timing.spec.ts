import { test, expect } from '@playwright/test';

test('flaky timing: button appears after a random delay', async ({ page }) => {
  const delay = Math.floor(Math.random() * 1000); // 0 to 999 ms
  await page.setContent(`
    <button id="book" hidden>Book now</button>
    <script>
      setTimeout(() => { document.getElementById('book').hidden = false; }, ${delay});
    </script>`);
  await page.waitForTimeout(500); // the bug: a fixed wait that's sometimes too short
  expect(await page.getByRole('button', { name: 'Book now' }).isVisible()).toBe(true);
});