// Автотесты «Кедр-lite» (платёжный модуль: основной провайдер → ретраи → резервный).
//
// Приложение использует Math.random() для сбоев провайдера, потери ответа и задержек.
// Чтобы прогон был детерминированным, подменяем Math.random очередью значений.
// Порядок вызовов в pay() на одну попытку основного провайдера:
//   1) задержка sleep      2) сбой провайдера (< 0.5 = сбой)      3) потеря ответа (< 0.35 = потерян)
// Резервный провайдер: 1) задержка  2) сбой (< 0.1 = сбой).
// Когда очередь пуста — возвращается 0.99: «всё штатно, без сбоев и потерь».
const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_URL = pathToFileURL(path.resolve(__dirname, '..', 'kedr_lite.html')).href;

// Значения для Math.random с понятными именами
const FAST = 0;      // минимальная задержка sleep
const FAIL = 0.1;    // провайдер вернул временную ошибку / ответ потерян
const OK = 0.99;     // провайдер ответил штатно / ответ дошёл

async function openApp(page, randoms = []) {
  await page.addInitScript((seq) => {
    const queue = [...seq];
    Math.random = () => (queue.length ? queue.shift() : 0.99);
  }, randoms);
  await page.goto(APP_URL);
}

async function pay(page, amount) {
  await page.getByLabel('Сумма платежа (₽)').fill(amount);
  await page.getByRole('button', { name: 'Оплатить' }).click();
  // ждём конечный статус, а не «Обработка…»
  await expect(page.locator('#status')).toHaveText(/Оплата прошла|Платёж не прошёл/, { timeout: 15_000 });
}

async function totalCharged(page) {
  const text = await page.locator('#total').textContent();
  return Number(String(text).replace(/\s/g, ''));
}

test.describe('Кедр-lite: штатные сценарии (зелёные)', () => {
  test('GREEN-1: оплата 500 ₽ проходит — статус «✅ Оплата прошла», списано 500 ₽', async ({ page }) => {
    await openApp(page);

    await pay(page, '500');

    await expect(page.locator('#status')).toHaveText('✅ Оплата прошла: 500 ₽');
    expect(await totalCharged(page)).toBe(500);
    await expect(page.locator('#log tbody')).toContainText('списано успешно: 500 ₽');
  });

  test('GREEN-2: временная ошибка провайдера → ретрай → оплата прошла, списано ровно один раз', async ({ page }) => {
    // попытка 1: задержка, ошибка провайдера; попытка 2: задержка, успех, ответ дошёл
    await openApp(page, [FAST, FAIL, FAST, OK, OK]);

    await pay(page, '500');

    await expect(page.locator('#status')).toHaveText('✅ Оплата прошла: 500 ₽');
    await expect(page.locator('#log tbody')).toContainText('ошибка провайдера (временная)');
    expect(await totalCharged(page)).toBe(500);
  });
});

test.describe('Кедр-lite: баги (красные — должны падать, пока баг не исправлен)', () => {
  test('RED-1 [K-01]: 60 000 ₽ (выше лимитов обоих провайдеров) — НЕ должно быть «Оплата прошла»', async ({ page }) => {
    await openApp(page);

    await pay(page, '60000');

    // Ожидаем честный отказ: ни один провайдер не принимает такую сумму
    await expect(page.locator('#status')).toHaveText('❌ Платёж не прошёл');
    expect(await totalCharged(page)).toBe(0);
  });

  test('RED-2 [K-02]: 15 000 ₽ через резервный провайдер — списывается 15 000 ₽, а не 999 ₽', async ({ page }) => {
    // 15 000 > лимита основного (10 000) → после ретраев уходит на резервный (лимит 50 000)
    await openApp(page);

    await pay(page, '15000');

    await expect(page.locator('#status')).toHaveText(/Оплата прошла/);
    expect(await totalCharged(page), 'сумма в «Всего списано» должна совпадать с суммой платежа').toBe(15000);
  });

  test('RED-3 [K-03]: таймаут ответа → ретрай → 1 списание (идемпотентность, сценарий INC-42)', async ({ page }) => {
    // попытка 1: провайдер СПИСАЛ, но ответ потерян (таймаут); попытка 2: снова успех
    await openApp(page, [FAST, OK, FAIL, FAST, OK, OK]);

    await pay(page, '500');

    await expect(page.locator('#status')).toHaveText('✅ Оплата прошла: 500 ₽');
    await expect(page.locator('#log tbody')).toContainText('ответ потерян (таймаут)');
    expect(await totalCharged(page), 'один платёж = одно списание').toBe(500);
  });

  test('RED-4 [K-04]: сумма «abc» не принимается — ошибка ввода, ничего не списано', async ({ page }) => {
    await openApp(page);

    await page.getByLabel('Сумма платежа (₽)').fill('abc');
    await page.getByRole('button', { name: 'Оплатить' }).click();

    // дожидаемся конечного статуса (не пустой и не «Обработка…»), иначе проверка пройдёт раньше времени
    const status = page.locator('#status');
    await expect(status).not.toHaveText(/^(Обработка…)?$/, { timeout: 15_000 });
    await expect(status, 'нечисловая сумма должна отклоняться').not.toContainText('Оплата прошла');
    await expect(page.locator('#total')).toHaveText('0');
  });
});
