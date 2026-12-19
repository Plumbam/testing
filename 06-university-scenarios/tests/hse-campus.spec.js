const { test, expect } = require('@playwright/test');

const cards = page => page.getByRole('link').filter({
  has: page.getByRole('heading', { level: 3 }),
});
const campuses = page => cards(page).getByRole('listitem', { name: 'Кампус', exact: true });
const links = page => cards(page).evaluateAll(items => items.map(item => item.href).sort());

async function selectPerm(page) {
  await page.getByText('Кампус', { exact: true }).click();
  await page.getByRole('region').getByText('Пермь', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Найти программу...' }).click();
  await expect(page).toHaveURL(url => Boolean(url.searchParams.get('campus')));
  await expect(campuses(page).first()).toHaveText('Пермь');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/n/education/', { waitUntil: 'domcontentloaded' });
  await expect(cards(page).first()).toBeVisible();
});

test('S1. Фильтр Перми оставляет только программы этого кампуса', async ({ page }) => {
  await expect(campuses(page).filter({ hasNotText: 'Пермь' }).first()).toBeVisible();
  await selectPerm(page);

  const count = await cards(page).count();
  expect(count).toBeGreaterThan(0);
  await expect(campuses(page)).toHaveText(Array(count).fill('Пермь'));
});

test('S2. По ссылке в чистом браузерном контексте открывается та же подборка', async ({ page, browser }) => {
  await selectPerm(page);
  const original = await links(page);
  expect(original.length).toBeGreaterThan(0);

  const recipient = await browser.newPage({ locale: 'ru-RU' });
  try {
    await recipient.goto(page.url(), { waitUntil: 'domcontentloaded' });
    await expect(recipient.getByText('Кампус (1)', { exact: true })).toBeVisible();
    await expect.poll(() => links(recipient)).toEqual(original);
  } finally {
    await recipient.close();
  }
});

test('S3. Стоимость можно показать и скрыть без изменения списка программ', async ({ page }) => {
  const label = 'Показать стоимость обучения';
  const toggle = page.getByRole('checkbox', { name: label });
  const prices = cards(page).getByRole('listitem', { name: 'Стоимость обучения' });
  const original = await links(page);

  await expect(toggle).not.toBeChecked();
  await expect(prices).toHaveCount(0);
  await page.getByText(label, { exact: true }).click();
  await expect(toggle).toBeChecked();
  await expect(prices.first()).toBeVisible();
  await expect(prices.first()).toContainText(/[1-9][\d\s]*руб\. в год/);
  expect(await links(page)).toEqual(original);

  await page.getByText(label, { exact: true }).click();
  await expect(toggle).not.toBeChecked();
  await expect(prices).toHaveCount(0);
  expect(await links(page)).toEqual(original);
});
