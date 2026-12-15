// Page Object: страница отдельной образовательной программы (открывается из карточки каталога).
// Страницы программ свёрстаны по-разному (www.hse.ru, spb.hse.ru, design.hse.ru…),
// общее у них — заголовок H1 с названием программы.

class ProgramPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 }).first();
  }
}

module.exports = { ProgramPage };
