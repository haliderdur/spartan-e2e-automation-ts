import { Locator, Page } from '@playwright/test';
import { GenderApi, GenderUiForm, SpartanPayload } from '../types/spartan.types';
import { toUiGender } from '../utilities/test-data';
import { BasePage } from './base.page';

export class EditSpartanPage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly genderSelect: Locator;
  readonly phoneInput: Locator;
  readonly updateButton: Locator;
  readonly cancelLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Edit Spartan' });
    this.nameInput = page.getByPlaceholder('Mike');
    this.genderSelect = page.locator('#genderSelect');
    this.phoneInput = page.getByPlaceholder('1234567890');
    this.updateButton = page.getByRole('button', { name: 'Update' });
    this.cancelLink = page.getByRole('link', { name: 'Cancel' });
  }

  async open(id: number): Promise<void> {
    await this.goto(`/web/v2/spartans/edit/${id}`);
  }

  async updateSpartan(
    data: Partial<{ name: string; gender: GenderApi | GenderUiForm; phone: string }>,
  ): Promise<void> {
    if (data.name !== undefined) {
      await this.nameInput.fill(data.name);
    }
    if (data.gender !== undefined) {
      const uiGender = data.gender === 'Male' || data.gender === 'Female'
        ? toUiGender(data.gender)
        : data.gender;
      await this.genderSelect.selectOption(uiGender);
    }
    if (data.phone !== undefined) {
      await this.phoneInput.fill(data.phone);
    }
    await this.updateButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelLink.click();
  }
}
