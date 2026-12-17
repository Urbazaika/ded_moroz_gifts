const { test, expect } = require('@playwright/test');

const LOAD = { waitUntil: 'domcontentloaded' };

test.describe('Профиль', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register', LOAD);
    await page.fill('input[name="name"]', 'Prof');
    await page.fill('input[name="email"]', 'pr' + Date.now() + '@e.com');
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/profile');
  });

  test('Отображает имя и email', async ({ page }) => {
    await expect(page.locator('#name')).toHaveText('Prof');
    await expect(page.locator('body')).toContainText('@e.com');
  });

  test('Баланс в #points', async ({ page }) => {
    await expect(page.locator('#points')).toHaveText('100');
  });

  test('После заказа баланс меньше', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await expect(page.locator('#msg')).toContainText('Заказ оформлен!');
    await page.goto('/profile', LOAD);
    const p = Number(await page.locator('#points').textContent());
    expect(p).toBeLessThan(100);
  });

  test('После отмены баланс = 100', async ({ page }) => {
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await expect(page.locator('#msg')).toContainText('Заказ оформлен!');
    await page.goto('/orders', LOAD);
    await page.locator('.cancel-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/profile', LOAD);
    await expect(page.locator('#points')).toHaveText('100');
  });
});
