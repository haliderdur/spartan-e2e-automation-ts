import { faker } from '@faker-js/faker';
import {
  GenderApi,
  GenderUiForm,
  SpartanPartialUpdateDTO,
  SpartanPayload,
} from '../types/spartan.types';

/**
 * Generates a unique, valid Spartan payload using Faker.
 * Phone strictly matches the backend regex `^\d{10,13}$`.
 */
export function generateSpartanData(overrides: Partial<SpartanPayload> = {}): SpartanPayload {
  const firstName = faker.person.firstName().replace(/[^a-zA-Z]/g, '') || 'Spartan';
  const uniqueSuffix = faker.string.alphanumeric({ length: 4, casing: 'upper' });
  const gender: GenderApi = overrides.gender ?? faker.helpers.arrayElement(['Male', 'Female']);
  const phone = overrides.phone ?? faker.string.numeric({ length: 10, allowLeadingZeros: false });

  return {
    name: overrides.name ?? `${firstName}_${uniqueSuffix}`,
    gender,
    phone,
  };
}

/**
 * Generates a partial update payload for PATCH /api/v2/spartans/{id}.
 */
export function generatePartialSpartanData(
  overrides: SpartanPartialUpdateDTO = {},
): SpartanPartialUpdateDTO {
  const firstName = faker.person.firstName().replace(/[^a-zA-Z]/g, '') || 'Updated';
  const uniqueSuffix = faker.string.alphanumeric({ length: 4, casing: 'upper' });

  return {
    name: `${firstName}_Upd_${uniqueSuffix}`,
    phone: faker.string.numeric({ length: 10, allowLeadingZeros: false }),
    ...overrides,
  };
}

/**
 * Generates an invalid phone number (shorter than 10 digits) for negative tests.
 */
export function generateInvalidPhone(): string {
  return faker.string.numeric({ length: 5 });
}

/**
 * Converts API gender (`Male` | `Female`) to the UI Add/Edit <select> option value (`MALE` | `FEMALE`).
 */
export function toUiGender(gender: GenderApi): GenderUiForm {
  return gender.toUpperCase() as GenderUiForm;
}
