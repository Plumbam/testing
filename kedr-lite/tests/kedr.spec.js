import { test, expect } from '@playwright/test';
import path from 'path';

const APP = 'file://' + path.resolve(process.cwd(), 'kedr-lite/kedr_lite.html');

test.beforeEach(async ({ page }) => {
  // Убираем случайность: провайдеры не падают, ответ не теряется
  await page.addInitScript(() => { Math.random = () => 0.99; });
  await page.goto(APP);
});

test('штатный сценарий: 500 ₽ — оплата проходит', async ({ page }) => {
  await page.fill('#amount', '500');
  await page.click('#pay');
  await expect(page.locator('#status')).toContainText('✅ Оплата прошла', { timeout: 15000 });
  await expect(page.locator('#total')).toHaveText('500');
});

test('БАГ 1: сумма больше лимита всех провайдеров не должна показывать успех', async ({ page }) => {
  await page.fill('#amount', '60000');
  await page.click('#pay');
  // Правильное поведение: ошибка, а не «Оплата прошла»
  await expect(page.locator('#status')).not.toContainText('✅ Оплата прошла');
});

test('БАГ 2: резервный провайдер должен списывать введённую сумму, а не 999', async ({ page }) => {
  await page.fill('#amount', '20000'); // выше лимита основного (10 000) → уходит на резервный
  await page.click('#pay');
  await expect(page.locator('#status')).toContainText('✅', { timeout: 15000 });
  const total = Number((await page.locator('#total').innerText()).replace(/\D/g, ''));
  expect(total).toBe(20000);
});
