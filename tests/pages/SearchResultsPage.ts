import { type Locator, type Page } from '@playwright/test';

export class SearchResultsPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(query: string) {
    // Используем прямую ссылку на поиск ВШЭ с параметром
    await this.page.goto(`https://www.hse.ru/search/?q=${encodeURIComponent(query)}`, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Ждем загрузки страницы
    await this.page.waitForTimeout(2000);
  }
}
