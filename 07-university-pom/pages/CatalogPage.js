const { CampusFilter } = require('./CampusFilter');

class CatalogPage {
  constructor(page) {
    this.page = page;
    this.filter = new CampusFilter(page);
    this.cards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
    this.campuses = this.cards.getByRole('listitem', { name: 'Кампус', exact: true });
    this.prices = this.cards.getByRole('listitem', { name: 'Стоимость обучения' });
    const label = 'Показать стоимость обучения';
    this.priceToggle = page.getByRole('checkbox', { name: label });
    this.priceLabel = page.getByText(label, { exact: true });
  }

  async open(url = '/n/education/') {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.cards.first().waitFor();
  }

  get url() {
    return this.page.url();
  }

  get campusParam() {
    return new URL(this.url).searchParams.get('campus');
  }

  links() {
    return this.cards.evaluateAll(cards => cards.map(card => card.href).sort());
  }

  async cities() {
    const labels = await this.campuses.allInnerTexts();
    return [...new Set(labels.map(label => label.trim()))].sort();
  }

  togglePrices() {
    return this.priceLabel.click();
  }
}

module.exports = { CatalogPage };
