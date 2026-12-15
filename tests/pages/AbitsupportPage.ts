import { type Locator, type Page } from '@playwright/test';

export class AbitsupportPage {
  readonly page: Page;
  readonly mainHeading: Locator;
  readonly contactInfo: Locator;
  readonly emailLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainHeading = page.getByRole('heading', { level: 1 });
    this.contactInfo = page.getByText(/обращени|связ|поддержк/i).first();
    this.emailLink = page.locator('a[href^="mailto:"]').first();
  }

  async goto() {
    await this.page.goto('https://ma.hse.ru/abitsupport', { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
}
