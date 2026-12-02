import { Locator, Page } from '@playwright/test';
import { GenderApi } from '../types/spartan.types';
import { BasePage } from './base.page';

export class SpartansListPage extends BasePage {
  readonly addSpartanButton: Locator;
  readonly backToHomeButton: Locator;
  readonly totalCountBadge: Locator;
  readonly captionText: Locator;
  readonly nameSearchInput: Locator;
  readonly genderFilterSelect: Locator;
  readonly searchButton: Locator;
  readonly clearButton: Locator;
  readonly spartansTable: Locator;
  readonly tableRows: Locator;
  readonly visibleTableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.addSpartanButton = page.getByRole('link', { name: 'Add Spartan' });
    this.backToHomeButton = page.getByRole('link', { name: 'Back to Home' });
    this.totalCountBadge = page.locator('#total_up_count');
    this.captionText = page.locator('#caption');
    this.nameSearchInput = page.getByPlaceholder('Name Contains...');
    this.genderFilterSelect = page.locator('#gender');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.clearButton = page.getByRole('button', { name: 'Clear' });
    this.spartansTable = page.locator('#myTable');
    this.tableRows = page.locator('#myTable tbody tr');
    this.visibleTableRows = page.locator('#myTable tbody tr:visible');
  }

  async open(): Promise<void> {
    await this.goto('/web/v2/spartans');
    await this.spartansTable.waitFor({ state: 'visible' });
  }

  async clickAddSpartan(): Promise<void> {
    await this.addSpartanButton.click();
  }

  async searchByName(name: string): Promise<void> {
    await this.nameSearchInput.fill(name);
    await this.searchButton.click();
  }

  async filterByGender(gender: GenderApi | ''): Promise<void> {
    await this.genderFilterSelect.selectOption(gender);
    await this.searchButton.click();
  }

  async search(criteria: { name?: string; gender?: GenderApi | '' }): Promise<void> {
    if (criteria.name !== undefined) {
      await this.nameSearchInput.fill(criteria.name);
    }
    if (criteria.gender !== undefined) {
      await this.genderFilterSelect.selectOption(criteria.gender);
    }
    await this.searchButton.click();
  }

  async clearFilters(): Promise<void> {
    await this.clearButton.click();
  }

  rowById(id: number): Locator {
    return this.tableRows.filter({ has: this.page.locator(`#view_spartan_${id}`) });
  }

  viewLinkById(id: number): Locator {
    return this.page.locator(`#view_spartan_${id}`);
  }

  editLinkById(id: number): Locator {
    return this.page.locator(`#edit_spartan_${id}`);
  }

  deleteLinkById(id: number): Locator {
    return this.page.locator(`#delete_spartan_${id}`);
  }

  async viewSpartan(id: number): Promise<void> {
    await this.viewLinkById(id).click();
  }

  async editSpartan(id: number): Promise<void> {
    await this.editLinkById(id).click();
  }

  async deleteSpartan(id: number): Promise<void> {
    await this.deleteLinkById(id).click();
  }

  async getTotalCount(): Promise<number> {
    const raw = (await this.totalCountBadge.innerText()).trim();
    return Number(raw);
  }

  async getRowDataById(id: number): Promise<{ id: string; name: string; phone: string; gender: string }> {
    const cells = this.rowById(id).locator('td');
    return {
      id: (await cells.nth(0).innerText()).trim(),
      name: (await cells.nth(1).innerText()).trim(),
      phone: (await cells.nth(2).innerText()).trim(),
      gender: (await cells.nth(3).innerText()).trim(),
    };
  }
}
