import { test, expect } from '@playwright/test';

test('flaky environment: rooms API sometimes returns 503', async ({ page }) => {
  await page.route('https://flaky.lab/**', async route => {
    if (route.request().url().endsWith('/api/rooms')) {
      if (Math.random() < 0.4) {
        return route.fulfill({ status: 503, body: 'Service unavailable' });
      }
      return route.fulfill({ json: [{ name: 'Suite 101' }, { name: 'Room 202' }] });
    }
    return route.fulfill({
      contentType: 'text/html',
      body: `
        <ul id="rooms"></ul>
        <script>
          fetch('/api/rooms')
            .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(rooms => {
              document.getElementById('rooms').innerHTML =
                rooms.map(r => '<li>' + r.name + '</li>').join('');
            })
            .catch(() => {
              document.getElementById('rooms').innerHTML = '<li>Error loading rooms</li>';
            });
        </script>`,
    });
  });

  await page.goto('https://flaky.lab/');
  await expect(page.getByRole('listitem')).toHaveCount(2);
});