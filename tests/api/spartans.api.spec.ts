import { expect, test } from '../../fixtures/spartan.fixture';
import {
  ExceptionWrapper,
  ResponseWrapper,
  SpartanDTO,
} from '../../types/spartan.types';
import {
  generateInvalidPhone,
  generatePartialSpartanData,
  generateSpartanData,
} from '../../utilities/test-data';

test.describe('Spartan REST API @api', () => {
  test('GET /api/v2/hello returns Hello World!', async ({ spartanApi }) => {
    const response = await spartanApi.healthCheck();
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain('Hello World!');
  });

  test('GET /api/v2/spartans returns list of Spartans', async ({ spartanApi }) => {
    const response = await spartanApi.getAllSpartans();
    expect(response.status()).toBe(200);

    const spartans = await spartanApi.parseSpartanList(response);
    expect(spartans.length).toBeGreaterThan(0);
    expect(spartans[0]).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        name: expect.any(String),
        gender: expect.stringMatching(/^(Male|Female)$/),
        phone: expect.any(String),
      }),
    );
  });

  test('POST /api/v2/spartans creates a new Spartan and returns 201', async ({
    spartanApi,
    cleanupSpartanIds,
  }) => {
    const payload = generateSpartanData();
    const response = await spartanApi.createSpartan(payload);
    expect(response.status()).toBe(201);

    const body = (await response.json()) as ResponseWrapper<SpartanDTO>;
    expect(body.data).toBeTruthy();
    expect(body.data.id).toBeGreaterThan(0);
    expect(body.data.name).toBe(payload.name);
    expect(body.data.gender).toBe(payload.gender);
    expect(body.data.phone).toBe(payload.phone);

    cleanupSpartanIds.push(body.data.id);
  });

  test('GET /api/v2/spartans/{id} retrieves an existing Spartan', async ({
    spartanApi,
    createdSpartan,
  }) => {
    const response = await spartanApi.getSpartanById(createdSpartan.id);
    expect(response.status()).toBe(200);

    const body = (await response.json()) as ResponseWrapper<SpartanDTO>;
    expect(body.data).toEqual(createdSpartan);
  });

  test('PUT /api/v2/spartans/{id} performs full update', async ({
    spartanApi,
    createdSpartan,
  }) => {
    const updatedPayload = generateSpartanData({
      gender: createdSpartan.gender === 'Male' ? 'Female' : 'Male',
    });

    const response = await spartanApi.updateSpartan(createdSpartan.id, updatedPayload);
    expect(response.status()).toBe(200);

    const getResponse = await spartanApi.getSpartanById(createdSpartan.id);
    expect(getResponse.status()).toBe(200);
    const body = (await getResponse.json()) as ResponseWrapper<SpartanDTO>;
    expect(body.data.name).toBe(updatedPayload.name);
    expect(body.data.gender).toBe(updatedPayload.gender);
    expect(body.data.phone).toBe(updatedPayload.phone);
  });

  test('PATCH /api/v2/spartans/{id} performs partial update', async ({
    spartanApi,
    createdSpartan,
  }) => {
    const partialPayload = generatePartialSpartanData();

    const response = await spartanApi.patchSpartan(createdSpartan.id, partialPayload);
    expect(response.status()).toBe(200);

    const getResponse = await spartanApi.getSpartanById(createdSpartan.id);
    expect(getResponse.status()).toBe(200);
    const body = (await getResponse.json()) as ResponseWrapper<SpartanDTO>;
    expect(body.data.name).toBe(partialPayload.name);
    expect(body.data.phone).toBe(partialPayload.phone);
    expect(body.data.gender).toBe(createdSpartan.gender);
  });

  test('GET /api/v2/spartans/search filters by nameContains and gender', async ({
    spartanApi,
    createdSpartan,
  }) => {
    const response = await spartanApi.searchSpartans({
      nameContains: createdSpartan.name,
      gender: createdSpartan.gender,
    });
    expect(response.status()).toBe(200);

    const results = await spartanApi.parseSpartanList(response);
    expect(results.some((s) => s.id === createdSpartan.id)).toBe(true);
  });

  test('DELETE /api/v2/spartans/{id} deletes Spartan and subsequent GET returns 404', async ({
    spartanApi,
    createdSpartan,
  }) => {
    const delResponse = await spartanApi.deleteSpartan(createdSpartan.id);
    expect(delResponse.status()).toBe(200);

    const getResponse = await spartanApi.getSpartanById(createdSpartan.id);
    expect(getResponse.status()).toBe(404);
  });

  test('POST /api/v2/spartans returns 400 on invalid phone number', async ({ spartanApi }) => {
    const invalidPayload = generateSpartanData({ phone: generateInvalidPhone() });
    const response = await spartanApi.createSpartan(invalidPayload);
    expect(response.status()).toBe(400);

    const errorBody = (await response.json()) as ExceptionWrapper;
    expect(errorBody.httpStatus).toBe('BAD_REQUEST');
    expect(errorBody.errorCount).toBeGreaterThan(0);
  });
});
