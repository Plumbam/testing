const { test, expect } = require('./fixtures');
const { sharedCity } = require('../data/campuses');

test('По ссылке в новой сессии открывается та же подборка', async ({ catalog, recipient }) => {
  await catalog.filter.toggle(sharedCity);
  await expect.poll(() => catalog.cities()).toEqual([sharedCity]);
  await expect.poll(() => catalog.campusParam).toBeTruthy();
  const original = await catalog.links();
  expect(original.length).toBeGreaterThan(0);

  await recipient.open(catalog.url);
  await expect(recipient.filter.trigger).toContainText('(1)');
  await expect.poll(() => recipient.links()).toEqual(original);
});

test('Показ и скрытие годовой стоимости сохраняют набор программ', async ({ catalog }) => {
  const original = await catalog.links();
  await expect(catalog.priceToggle).not.toBeChecked();
  await expect(catalog.prices).toHaveCount(0);

  await catalog.togglePrices();
  await expect(catalog.priceToggle).toBeChecked();
  await expect(catalog.prices.first()).toBeVisible();
  await expect(catalog.prices.first()).toContainText(/[1-9][\d\s]*руб\. в год/);
  expect(await catalog.links()).toEqual(original);

  await catalog.togglePrices();
  await expect(catalog.priceToggle).not.toBeChecked();
  await expect(catalog.prices).toHaveCount(0);
  expect(await catalog.links()).toEqual(original);
});
