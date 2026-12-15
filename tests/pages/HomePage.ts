import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly newsHeading: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    // Ищем заголовок "Новости" или "News" на главной
    this.newsHeading = page.getByRole('heading', { name: /новости|news/i });
    // Поле поиска на главной (может быть в шапке)
    this.searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/поиск/i));
  }

  async goto() {
    await this.page.goto('https://www.hse.ru', { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
}
