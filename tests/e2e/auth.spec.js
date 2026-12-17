const { test, expect } = require('@playwright/test');

const LOAD = { waitUntil: 'domcontentloaded' };

async function registerUser(page, email) {
  await page.goto('/register', LOAD);
  await page.fill('input[name="name"]', 'User');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', '123456');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/profile');
  await page.waitForLoadState('domcontentloaded');
}

async function logout(page) {
  await page.goto('/', LOAD);
  await page.waitForLoadState('domcontentloaded');
  await page.click('#logout');
  await page.waitForURL('http://localhost:3000/');
  await page.waitForLoadState('domcontentloaded');
}

test.describe('Авторизация', () => {
  test('Главная содержит заголовок «Дед Мороз»', async ({ page }) => {
    await page.goto('/', LOAD);
    await expect(page.locator('h1')).toContainText('Дед Мороз');
  });

  test('Для гостя видны «Войти» и «Регистрация»', async ({ page }) => {
    await page.goto('/', LOAD);
    await expect(page.locator('a[href="/login"]')).toBeVisible();
    await expect(page.locator('a[href="/register"]')).toBeVisible();
  });

  test('Для авторизованного видны «Профиль», «Мои заказы», «Выйти»', async ({ page }) => {
    await registerUser(page, 'auth' + Date.now() + '@e.com');
    await page.goto('/', LOAD);
    await expect(page.locator('a[href="/profile"]')).toBeVisible();
    await expect(page.locator('a[href="/orders"]')).toBeVisible();
    await expect(page.locator('#logout')).toBeVisible();
  });

  test('/register содержит поля name, email, password', async ({ page }) => {
    await page.goto('/register', LOAD);
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test('Регистрация → /profile, баланс 100', async ({ page }) => {
    await registerUser(page, 'new' + Date.now() + '@e.com');
    await expect(page.locator('#points')).toHaveText('100');
  });

  test('Дубликат email → ошибка', async ({ page }) => {
    const email = 'dup' + Date.now() + '@e.com';
    await registerUser(page, email);
    await logout(page);

    await page.goto('/register', LOAD);
    await page.fill('input[name="name"]', 'B');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await expect(page.locator('#error')).not.toBeEmpty();
  });

  test('Логин → /profile', async ({ page }) => {
    const email = 'lg' + Date.now() + '@e.com';
    await registerUser(page, email);
    await logout(page);

    await page.goto('/login', LOAD);
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', '123456');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/profile');
  });

  test('Неверный пароль → ошибка в #error', async ({ page }) => {
    await page.goto('/login', LOAD);
    await page.fill('input[name="email"]', 'nobody@e.com');
    await page.fill('input[name="password"]', 'wrong');
    await page.click('button[type="submit"]');
    await expect(page.locator('#error')).not.toBeEmpty();
  });

  test('«Выйти» возвращает на главную', async ({ page }) => {
    await registerUser(page, 'out' + Date.now() + '@e.com');
    await logout(page);
    await expect(page.locator('a[href="/login"]')).toBeVisible();
  });

  test('/profile без авторизации → /login', async ({ page }) => {
    await page.goto('/profile', LOAD);
    await expect(page).toHaveURL(/\/login/);
  });
});
