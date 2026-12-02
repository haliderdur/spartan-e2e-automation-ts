import { Locator, Page } from '@playwright/test';
import { GenderApi, GenderUiForm, SpartanPayload } from '../types/spartan.types';
import { toUiGender } from '../utilities/test-data';
import { BasePage } from './base.page';

export class AddSpartanPage extends BasePage {
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly genderSelect: Locator;
  readonly phoneInput: Locator;
  readonly saveButton: Locator;
  readonly cancelLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Add Spartan' });
    this.nameInput = page.getByPlaceholder('Mike');
    this.genderSelect = page.locator('#genderSelect');
    this.phoneInput = page.getByPlaceholder('1234567890');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelLink = page.getByRole('link', { name: 'Cancel' });
  }

  async open(): Promise<void> {
    await this.goto('/web/v2/spartans/add');
  }

  async fillForm(data: { name: string; gender: GenderApi | GenderUiForm; phone: string }): Promise<void> {
    const uiGender = data.gender === 'Male' || data.gender === 'Female'
      ? toUiGender(data.gender)
      : data.gender;

    await this.nameInput.fill(data.name);
    await this.genderSelect.selectOption(uiGender);
    await this.phoneInput.fill(data.phone);
  }

  async submit(): Promise<void> {
    await this.saveButton.click();
  }

  async createSpartan(data: SpartanPayload): Promise<void> {
    await this.fillForm(data);
    await this.submit();
  }

  async cancel(): Promise<void> {
    await this.cancelLink.click();
  }
}
