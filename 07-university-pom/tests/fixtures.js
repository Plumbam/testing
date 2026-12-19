const { test: base, expect } = require('@playwright/test');
const { CatalogPage } = require('../pages/CatalogPage');

const test = base.extend({
  catalog: async ({ page }, use) => {
    const catalog = new CatalogPage(page);
    await catalog.open();
    await use(catalog);
  },
  recipient: async ({ browser, locale }, use) => {
    const page = await browser.newPage({ locale });
    try {
      await use(new CatalogPage(page));
    } finally {
      await page.close();
    }
  },
});

module.exports = { test, expect };
