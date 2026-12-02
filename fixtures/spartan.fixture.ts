import { test as base, expect } from '@playwright/test';
import { AddSpartanPage } from '../pages/add-spartan.page';
import { EditSpartanPage } from '../pages/edit-spartan.page';
import { HomePage } from '../pages/home.page';
import { SpartansListPage } from '../pages/spartans-list.page';
import { ViewSpartanPage } from '../pages/view-spartan.page';
import { SpartanDTO } from '../types/spartan.types';
import { SpartanApiClient } from '../utilities/spartan-api.client';
import { generateSpartanData } from '../utilities/test-data';

type SpartanFixtures = {
  homePage: HomePage;
  spartansListPage: SpartansListPage;
  addSpartanPage: AddSpartanPage;
  viewSpartanPage: ViewSpartanPage;
  editSpartanPage: EditSpartanPage;
  spartanApi: SpartanApiClient;
  createdSpartan: SpartanDTO;
  cleanupSpartanIds: number[];
};

export const test = base.extend<SpartanFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  spartansListPage: async ({ page }, use) => {
    await use(new SpartansListPage(page));
  },

  addSpartanPage: async ({ page }, use) => {
    await use(new AddSpartanPage(page));
  },

  viewSpartanPage: async ({ page }, use) => {
    await use(new ViewSpartanPage(page));
  },

  editSpartanPage: async ({ page }, use) => {
    await use(new EditSpartanPage(page));
  },

  spartanApi: async ({ request }, use) => {
    await use(new SpartanApiClient(request));
  },

  createdSpartan: async ({ spartanApi }, use) => {
    const payload = generateSpartanData();
    const created = await spartanApi.createSpartanAndReturn(payload);
    await use(created);

    // Best-effort cleanup (ignores 404 if the test already deleted this Spartan)
    const delResponse = await spartanApi.deleteSpartan(created.id);
    if (![200, 204, 404].includes(delResponse.status())) {
      console.warn(`Cleanup warning: DELETE /api/v2/spartans/${created.id} returned ${delResponse.status()}`);
    }
  },

  cleanupSpartanIds: async ({ spartanApi }, use) => {
    const ids: number[] = [];
    await use(ids);

    for (const id of ids) {
      await spartanApi.deleteSpartan(id).catch(() => undefined);
    }
  },
});

export { expect };
