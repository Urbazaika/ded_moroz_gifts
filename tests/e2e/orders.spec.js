const { test, expect } = require('@playwright/test');

const LOAD = { waitUntil: 'domcontentloaded' };

async function login(page, email) {
  await page.goto('/register', LOAD);
  await page.fill('input[name="name"]', 'O');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/profile');
}

test.describe('Заказы', () => {
  test('Успешное оформление', async ({ page }) => {
    await login(page, 'ok' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await expect(page.locator('#msg')).toContainText('Заказ оформлен!');
  });

  test('Баланс уменьшается', async ({ page }) => {
    await login(page, 'bal' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    const before = await page.locator('#points').textContent();
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    const after = await page.locator('#points').textContent();
    expect(Number(after)).toBeLessThan(Number(before));
  });

  test('Недостаток баллов', async ({ page }) => {
    await login(page, 'poor' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    for (let i = 0; i < 2; i++) {
      await page.locator('.order-btn').first().click();
      await page.waitForTimeout(700);
    }
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    const msg = await page.locator('#msg').textContent();
    expect(msg.length).toBeGreaterThan(0);
    expect(msg).not.toContain('Заказ оформлен');
  });

  test('Заказ появляется на /orders', async ({ page }) => {
    await login(page, 'ord' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await expect(page.locator('#orderList li')).toHaveCount(1);
  });

  test('В заказе есть название и цена', async ({ page }) => {
    await login(page, 'txt' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    const text = await page.locator('#orderList li').first().textContent();
    expect(text).toContain('баллов');
  });

  test('Статус pending', async ({ page }) => {
    await login(page, 'st' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await expect(page.locator('.status').first()).toHaveText('pending');
  });

  test('Кнопка Отменить есть у pending', async ({ page }) => {
    await login(page, 'cb' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await expect(page.locator('.cancel-btn')).toBeVisible();
  });

  test('После отмены статус cancelled', async ({ page }) => {
    await login(page, 'cn' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await page.locator('.cancel-btn').first().click();
    await page.waitForTimeout(700);
    await expect(page.locator('.status').first()).toHaveText('cancelled');
  });

  test('После отмены кнопка исчезает', async ({ page }) => {
    await login(page, 'hc' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await page.locator('.cancel-btn').first().click();
    await page.waitForTimeout(700);
    await expect(page.locator('.cancel-btn')).toHaveCount(0);
  });

  test('После отмены баланс восстанавливается', async ({ page }) => {
    await login(page, 'rb' + Date.now() + '@e.com');
    await page.goto('/gifts', LOAD);
    await page.locator('.order-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/orders', LOAD);
    await page.locator('.cancel-btn').first().click();
    await page.waitForTimeout(700);
    await page.goto('/profile', LOAD);
    await expect(page.locator('#points')).toHaveText('100');
  });
});
