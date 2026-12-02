import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ViewSpartanPage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly genderInput: Locator;
  readonly phoneInput: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Spartan Details' });
    this.nameInput = page.locator('#name');
    this.genderInput = page.locator('#gender');
    this.phoneInput = page.locator('#phone');
  }

  async open(id: number): Promise<void> {
    await this.goto(`/web/v2/spartans/${id}`);
  }

  async getDetails(): Promise<{ name: string; gender: string; phone: string }> {
    return {
      name: await this.nameInput.inputValue(),
      gender: await this.genderInput.inputValue(),
      phone: await this.phoneInput.inputValue(),
    };
  }
}
