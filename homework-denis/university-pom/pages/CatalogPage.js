// Page Object: каталог образовательных программ НИУ ВШЭ.
// Класс знает, ГДЕ элементы и ЧТО с ними можно сделать. Проверок (expect) здесь нет —
// что считать правильным, решает тест.

const CATALOG_URL = '/education/programs/';

class CatalogPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.search = page.getByPlaceholder('Найти программу...');
    this.pageSize = page.getByRole('combobox');
    this.counter = page.getByText(/^Найдено:/);
    this.emptyState = page.getByText('Программ не найдено');
    // Карточка программы — ссылка, внутри которой заголовок H3 с названием
    this.cards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
    // Переключатель уровня образования встроен в H1: «Программы [бакалавриата ▾]»
    this.levelSwitch = page.locator('h1').getByText('бакалавриата').first();
  }

  async open() {
    await this.page.goto(CATALOG_URL);
  }

  /** @param {string} query */
  async searchFor(query) {
    await this.search.fill(query);
  }

  async showAll() {
    await this.pageSize.selectOption('all');
  }

  /** @param {string} levelLabel — подпись уровня в заголовке, например «магистратуры» */
  async chooseLevel(levelLabel) {
    await this.levelSwitch.click();
    await this.page.getByText(levelLabel, { exact: true }).click();
  }

  /** Число из «Найдено: 124 программы» */
  async total() {
    const text = await this.counter.innerText();
    const match = text.match(/(\d[\d\s]*)/);
    return match ? Number(match[1].replace(/\s/g, '')) : NaN;
  }

  async cardCount() {
    return this.cards.count();
  }

  /** @param {number} index */
  card(index) {
    return this.cards.nth(index);
  }

  /** @param {import('@playwright/test').Locator} card */
  async cardTitle(card) {
    return (await card.getByRole('heading', { level: 3 }).innerText()).trim();
  }

  /** @param {string | RegExp} text — карточки, в которых НЕТ этого текста */
  cardsWithout(text) {
    return this.cards.filter({ hasNotText: text });
  }
}

module.exports = { CatalogPage, CATALOG_URL };
