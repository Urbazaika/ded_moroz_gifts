const { test, expect } = require('@playwright/test');

const LOAD = { waitUntil: 'domcontentloaded' };

test.describe('Подарки', () => {
  test('/gifts отображает список', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    await expect(page.locator('#giftList')).toBeVisible();
  });

  test('Не менее 5 подарков', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    const count = await page.locator('.gift-item').count();
    expect(count).toBeGreaterThanOrEqual(5);
  });

  test('src у картинок не пустой', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    const imgs = page.locator('.gift-item img');
    const n = await imgs.count();
    for (let i = 0; i < n; i++) {
      const src = await imgs.nth(i).getAttribute('src');
      expect(src).toBeTruthy();
    }
  });

  test('onerror подставляет default-gift.png', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    const img = page.locator('.gift-item img').first();
    await img.evaluate(el => { el.src = 'http://localhost:9999/broken.png'; });
    await page.waitForFunction(() => {
      const el = document.querySelector('.gift-item img');
      return el && el.getAttribute('src') === '/images/default-gift.png';
    });
  });

  test('Для гостя кнопок «Оформить» нет', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    await expect(page.locator('.order-btn')).toHaveCount(0);
  });

  test('Для авторизованного кнопки видны у подарков с stock>0', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Cat');
    await page.fill('input[name="email"]', `cat${Date.now()}@e.com`);
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/profile');
    await page.goto('/gifts', LOAD);
    const count = await page.locator('.order-btn').count();
    expect(count).toBeGreaterThan(0);
  });
});