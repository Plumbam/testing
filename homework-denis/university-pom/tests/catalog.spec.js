// Каталог: пагинация, фильтр уровня, переход на страницу программы.
const { test, expect } = require('@playwright/test');
const { CatalogPage } = require('../pages/CatalogPage');
const { ProgramPage } = require('../pages/ProgramPage');
const { masterLevel, defaultPageSize } = require('../data/catalog-data');

test.describe('Каталог программ', () => {
  test(`«Показывать по»: ${defaultPageSize} → ${defaultPageSize} карточек, «Все» → столько, сколько в счётчике`, async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open();

    await expect(catalog.pageSize).toHaveValue(String(defaultPageSize));
    const total = await catalog.total();
    test.skip(total <= defaultPageSize, 'программ меньше размера страницы — пагинацию проверить не на чем');
    await expect(catalog.cards).toHaveCount(defaultPageSize);

    await catalog.showAll();
    await expect(catalog.cards).toHaveCount(total);
  });

  test(`уровень «${masterLevel.label}»: адрес, заголовок и только программы со степенью «${masterLevel.degree}»`, async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open();
    await catalog.chooseLevel(masterLevel.label);

    await expect(page).toHaveURL(masterLevel.url);
    await expect(page).toHaveTitle(masterLevel.title);
    await catalog.showAll();
    await expect(async () => {
      expect(await catalog.cardCount()).toBe(await catalog.total());
    }).toPass({ timeout: 15_000 });
    await expect(catalog.cardsWithout(masterLevel.degree)).toHaveCount(0);
  });

  test('карточка программы открывает страницу с тем же названием', async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.open();
    const card = catalog.card(0);
    const title = await catalog.cardTitle(card);
    const href = await card.getAttribute('href');

    await card.click();

    const program = new ProgramPage(page);
    await expect(page).toHaveURL(href);
    await expect(program.title).toContainText(title);
  });
});
