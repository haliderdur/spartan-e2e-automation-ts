import { expect, test } from '../../fixtures/spartan.fixture';
import { ResponseWrapper, SpartanDTO } from '../../types/spartan.types';
import { generatePartialSpartanData, generateSpartanData, toUiGender } from '../../utilities/test-data';

test.describe('Spartan End-to-End (UI + API) @e2e', () => {
  test('Create in UI -> Verify in API -> Patch in API -> Verify in UI -> Delete in UI -> Verify 404 in API', async ({
    homePage,
    addSpartanPage,
    spartansListPage,
    viewSpartanPage,
    spartanApi,
    cleanupSpartanIds,
    page,
  }) => {
    const newSpartan = generateSpartanData();

    // 1. Navigate from Home -> Add Spartan and submit via UI
    await homePage.open();
    await homePage.goToAddSpartan();
    await expect(addSpartanPage.heading).toBeVisible();

    await addSpartanPage.createSpartan(newSpartan);
    await expect(page).toHaveURL(/\/web\/v2\/spartans$/);

    // 2. Verify via API search & capture generated ID for tracking/cleanup
    const searchRes = await spartanApi.searchSpartans({
      nameContains: newSpartan.name,
      gender: newSpartan.gender,
    });
    expect(searchRes.status()).toBe(200);
    const matches = await spartanApi.parseSpartanList(searchRes);
    const created = matches.find(
      (s) => s.name === newSpartan.name && s.phone === newSpartan.phone,
    );
    expect(created).toBeDefined();
    const spartanId = created!.id;
    cleanupSpartanIds.push(spartanId);

    // 3. Patch via API and verify updated data in UI View page
    const patchPayload = generatePartialSpartanData();
    const patchRes = await spartanApi.patchSpartan(spartanId, patchPayload);
    expect(patchRes.status()).toBe(200);

    await viewSpartanPage.open(spartanId);
    const uiDetails = await viewSpartanPage.getDetails();
    expect(uiDetails.name).toBe(patchPayload.name);
    expect(uiDetails.phone).toBe(patchPayload.phone);
    expect(uiDetails.gender).toBe(toUiGender(newSpartan.gender));

    // 4. Delete via UI and verify 404 via API
    await spartansListPage.open();
    await spartansListPage.deleteSpartan(spartanId);
    await expect(spartansListPage.rowById(spartanId)).toHaveCount(0);

    const getAfterDelete = await spartanApi.getSpartanById(spartanId);
    expect(getAfterDelete.status()).toBe(404);
    const bodyAfterDelete = (await getAfterDelete.json()) as ResponseWrapper<SpartanDTO>;
    expect(bodyAfterDelete.data).toBeFalsy();
  });
});
