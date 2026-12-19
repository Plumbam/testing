import { test, expect } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const appUrl = pathToFileURL(path.resolve(__dirname, '..', 'kedr_lite.html')).href;

async function openApp(page, randomValue = 0.99) {
  // 0.99 исключает случайные сбои и таймауты, 0 вызывает отказ обоих провайдеров.
  await page.addInitScript(value => { Math.random = () => value; }, randomValue);
  await page.goto(appUrl);
}

test('GREEN: Enter отправляет ровно один платёж на границе лимита основного провайдера', async ({ page }) => {
  await openApp(page);
  const amount = page.locator('#amount');
  await amount.fill('10000');
  await amount.press('Enter');

  await expect(page.locator('#status')).toContainText('Оплата прошла');
  await expect(page.locator('#total')).toHaveText('10 000');
  const rows = page.locator('#log tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(rows.locator('td:nth-child(2)')).toHaveText('Основной');
  await expect(rows.locator('.amt')).toHaveText('10 000');
});

test('GREEN: при отказе обоих провайдеров отображается ошибка, деньги не списаны', async ({ page }) => {
  await openApp(page, 0);
  await page.locator('#amount').fill('750');
  await page.locator('#pay').click();

  await expect(page.locator('#status')).toContainText('Платёж не прошёл');
  await expect(page.locator('#total')).toHaveText('0');
  // Журнал показывает последнюю попытку первой.
  const failures = page.locator('#log tbody tr').filter({ hasText: 'ошибка провайдера' });
  await expect(failures.locator('td:nth-child(2)')).toHaveText([
    'Резервный', 'Основной', 'Основной', 'Основной',
  ]);
});

test('RED: четвёртый независимый платёж должен начать с основного провайдера', async ({ page }) => {
  await openApp(page);
  const providers = page.locator('#log tbody tr td:nth-child(2)');
  for (const amount of [100, 200, 300, 400]) {
    await page.locator('#amount').fill(String(amount));
    await page.locator('#pay').click();
    await expect(page.locator('#status')).toContainText('Оплата прошла: ' + amount + ' ₽');
  }

  // У каждого платежа свой бюджет попыток. Сбоев и превышений лимита нет.
  await expect(providers).toHaveText(['Основной', 'Основной', 'Основной', 'Основной']);
  await expect(page.locator('#total')).toHaveText('1 000');
});
