import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  readonly heading: Locator;
  readonly webDataLink: Locator;
  readonly addSpartanLink: Locator;
  readonly apiDocLink: Locator;
  readonly navbarBrandLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Home', exact: true });
    this.webDataLink = page.getByRole('link', { name: 'Web Data' });
    this.addSpartanLink = page.getByRole('link', { name: 'Add Spartan' });
    this.apiDocLink = page.getByRole('link', { name: 'API Doc' });
    this.navbarBrandLink = page.getByRole('link', { name: 'Spartan Home Page' });
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  async goToWebData(): Promise<void> {
    await this.webDataLink.click();
  }

  async goToAddSpartan(): Promise<void> {
    await this.addSpartanLink.click();
  }

  async goToApiDoc(): Promise<void> {
    await this.apiDocLink.click();
  }
}
