// Поиск по каталогу программ. Данные — в data/catalog-data.js, локаторы и действия — в pages/CatalogPage.js.
const { test, expect } = require('@playwright/test');
const { CatalogPage } = require('../pages/CatalogPage');
const { searchQueries, noResultQueries } = require('../data/catalog-data');

test.describe('Поиск программ', () => {
  // Параметризованный тест: один сценарий — несколько наборов данных, каждый — отдельный тест в отчёте
  for (const query of searchQueries) {
    test(`запрос «${query}»: число карточек равно счётчику «Найдено»`, async ({ page }) => {
      const catalog = new CatalogPage(page);
      await catalog.open();
      const unfiltered = await catalog.total();
      await catalog.searchFor(query);
      await catalog.showAll();

      await expect(page).toHaveURL(/[?&]q=/);
      await expect(catalog.cards.first()).toBeVisible();
      // выдача и счётчик обновляются асинхронно — ждём, пока сойдутся
      await expect(async () => {
        const total = await catalog.total();
        // поиск действительно сузил каталог (иначе «счётчик = карточки» прошёл бы и без поиска)
        expect(total).toBeGreaterThan(0);
        expect(total).toBeLessThan(unfiltered);
        expect(await catalog.cardCount()).toBe(total);
      }).toPass({ timeout: 15_000 });
    });
  }

  for (const { name, query } of noResultQueries) {
    test(`запрос без результатов (${name}): «Найдено: 0 программ» и «Программ не найдено»`, async ({ page }) => {
      const catalog = new CatalogPage(page);
      await catalog.open();
      await catalog.searchFor(query);

      await expect(catalog.counter).toHaveText(/Найдено:\s*0 программ/);
      await expect(catalog.emptyState).toBeVisible();
      await expect(catalog.cards).toHaveCount(0);
    });
  }
});
