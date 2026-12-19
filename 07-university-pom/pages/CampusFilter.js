class CampusFilter {
  constructor(page) {
    this.trigger = page.getByText(/^Кампус(?: \(\d+\))?$/, { exact: true });
    this.menu = page.getByRole('region').filter({ has: page.getByRole('checkbox') });
    this.search = page.getByRole('textbox', { name: 'Найти программу...' });
  }

  async toggle(city) {
    await this.trigger.click();
    await this.menu.getByText(city, { exact: true }).click();
    await this.search.click();
  }
}

module.exports = { CampusFilter };
