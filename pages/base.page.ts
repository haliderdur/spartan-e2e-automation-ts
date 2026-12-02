import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get backToListLink(): Locator {
    return this.page.getByRole('link', { name: 'Back to the List' });
  }

  get backToHomeLink(): Locator {
    return this.page.getByRole('link', { name: 'Back to Home' });
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  async goBackToList(): Promise<void> {
    await this.backToListLink.click();
  }

  async goBackToHome(): Promise<void> {
    await this.backToHomeLink.click();
  }
}
