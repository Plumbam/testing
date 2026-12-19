const { test, expect } = require('./fixtures');
const { cities, pair, sharedCity } = require('../data/campuses');

for (const city of cities) {
  test(`Кампус «${city}» — все карточки относятся к выбранному городу`, async ({ catalog }) => {
    await expect.poll(() => catalog.cities()).not.toEqual([city]);
    await catalog.filter.toggle(city);

    await expect.poll(() => catalog.campusParam).toBeTruthy();
    await expect.poll(() => catalog.cities()).toEqual([city]);
    const count = await catalog.cards.count();
    expect(count).toBeGreaterThan(0);
    await expect(catalog.campuses).toHaveText(Array(count).fill(city));
  });
}

test('Снятие фильтра возвращает исходный список программ', async ({ catalog }) => {
  const initial = await catalog.links();
  await catalog.filter.toggle(sharedCity);
  await expect.poll(() => catalog.cities()).toEqual([sharedCity]);
  await expect.poll(() => catalog.links()).not.toEqual(initial);

  await catalog.filter.toggle(sharedCity);
  await expect.poll(() => catalog.campusParam).toBeNull();
  await expect.poll(() => catalog.links()).toEqual(initial);
});

test('При выборе двух кампусов видны оба города и нет посторонних', async ({ catalog }) => {
  await catalog.filter.toggle(pair[0]);
  await expect.poll(() => catalog.cities()).toEqual([pair[0]]);
  await catalog.filter.toggle(pair[1]);
  await expect(catalog.filter.trigger).toContainText('(2)');
  await expect.poll(() => catalog.cities()).toEqual([...pair].sort());
});
