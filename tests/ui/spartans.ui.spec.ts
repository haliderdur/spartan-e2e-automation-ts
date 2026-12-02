import { expect, test } from '../../fixtures/spartan.fixture';
import { generateSpartanData, toUiGender } from '../../utilities/test-data';

test.describe('Spartan Web Data UI @ui', () => {
  test('Home page displays navigation links to Web Data, Add Spartan, and API Doc', async ({
    homePage,
    page,
  }) => {
    await homePage.open();

    await expect(page).toHaveTitle('Spartan Home');
    await expect(homePage.heading).toBeVisible();
    await expect(homePage.webDataLink).toBeVisible();
    await expect(homePage.addSpartanLink).toBeVisible();
    await expect(homePage.apiDocLink).toBeVisible();
  });

  test('Web Data page filters Spartans client-side by name and gender, and clears filters', async ({
    spartansListPage,
    createdSpartan,
  }) => {
    await spartansListPage.open();
    const initialTotal = await spartansListPage.getTotalCount();
    expect(initialTotal).toBeGreaterThan(0);

    await spartansListPage.search({
      name: createdSpartan.name,
      gender: createdSpartan.gender,
    });

    await expect(spartansListPage.rowById(createdSpartan.id)).toBeVisible();
    await expect(spartansListPage.captionText).toContainText('Total returned :');

    await spartansListPage.clearFilters();
    expect(await spartansListPage.getTotalCount()).toBe(initialTotal);
  });

  test('View Spartan page displays read-only details for an existing Spartan', async ({
    spartansListPage,
    viewSpartanPage,
    createdSpartan,
    page,
  }) => {
    await spartansListPage.open();
    await spartansListPage.viewSpartan(createdSpartan.id);

    await expect(page).toHaveURL(new RegExp(`/web/v2/spartans/${createdSpartan.id}$`));
    await expect(viewSpartanPage.heading).toBeVisible();
    await expect(viewSpartanPage.nameInput).toHaveAttribute('readonly', '');

    const details = await viewSpartanPage.getDetails();
    expect(details.name).toBe(createdSpartan.name);
    expect(details.gender).toBe(toUiGender(createdSpartan.gender));
    expect(details.phone).toBe(createdSpartan.phone);
  });

  test('Edit Spartan page updates Spartan details in Web Data table', async ({
    spartansListPage,
    editSpartanPage,
    createdSpartan,
    page,
  }) => {
    const updatedData = generateSpartanData({
      gender: createdSpartan.gender === 'Male' ? 'Female' : 'Male',
    });

    await spartansListPage.open();
    await spartansListPage.editSpartan(createdSpartan.id);

    await expect(page).toHaveURL(new RegExp(`/web/v2/spartans/edit/${createdSpartan.id}$`));
    await expect(editSpartanPage.heading).toBeVisible();

    await editSpartanPage.updateSpartan(updatedData);
    await expect(page).toHaveURL(/\/web\/v2\/spartans$/);

    const rowData = await spartansListPage.getRowDataById(createdSpartan.id);
    expect(rowData.name).toBe(updatedData.name);
    expect(rowData.gender).toBe(toUiGender(updatedData.gender));
    expect(rowData.phone).toBe(updatedData.phone);
  });

  test('Delete link removes Spartan from Web Data table immediately', async ({
    spartansListPage,
    createdSpartan,
  }) => {
    await spartansListPage.open();
    await expect(spartansListPage.rowById(createdSpartan.id)).toBeVisible();

    await spartansListPage.deleteSpartan(createdSpartan.id);
    await expect(spartansListPage.rowById(createdSpartan.id)).toHaveCount(0);
  });
});
