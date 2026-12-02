import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import {
  ResponseWrapper,
  SpartanDTO,
  SpartanDTOList,
  SpartanPartialUpdateDTO,
  SpartanPayload,
  SpartanSearchParams,
} from '../types/spartan.types';
import { envConfig } from './env.config';

export class SpartanApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string = envConfig.baseUrl) {
    this.request = request;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...extra,
    };

    if (envConfig.apiToken) {
      headers.Authorization = `Bearer ${envConfig.apiToken}`;
    } else if (envConfig.apiUsername && envConfig.apiPassword) {
      const encoded = Buffer.from(`${envConfig.apiUsername}:${envConfig.apiPassword}`).toString('base64');
      headers.Authorization = `Basic ${encoded}`;
    }

    return headers;
  }

  async healthCheck(): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/api/v2/hello`, {
      headers: { Accept: 'text/plain' },
      timeout: envConfig.warmupTimeout,
    });
  }

  async getAllSpartans(): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/api/v2/spartans`, {
      headers: this.buildHeaders(),
    });
  }

  async getSpartanById(id: number): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/api/v2/spartans/${id}`, {
      headers: this.buildHeaders(),
    });
  }

  async createSpartan(payload: Partial<SpartanPayload> | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/api/v2/spartans`, {
      headers: this.buildHeaders({ 'Content-Type': 'application/json' }),
      data: payload,
    });
  }

  async updateSpartan(
    id: number,
    payload: Partial<SpartanPayload> | Record<string, unknown>,
  ): Promise<APIResponse> {
    return this.request.put(`${this.baseUrl}/api/v2/spartans/${id}`, {
      headers: this.buildHeaders({ 'Content-Type': 'application/json' }),
      data: payload,
    });
  }

  async patchSpartan(id: number, payload: SpartanPartialUpdateDTO): Promise<APIResponse> {
    return this.request.patch(`${this.baseUrl}/api/v2/spartans/${id}`, {
      headers: this.buildHeaders({ 'Content-Type': 'application/json' }),
      data: payload,
    });
  }

  async deleteSpartan(id: number): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}/api/v2/spartans/${id}`, {
      headers: this.buildHeaders(),
    });
  }

  async searchSpartans(params: SpartanSearchParams): Promise<APIResponse> {
    const query: Record<string, string> = {};
    if (params.nameContains !== undefined) query.nameContains = params.nameContains;
    if (params.gender !== undefined) query.gender = params.gender;

    return this.request.get(`${this.baseUrl}/api/v2/spartans/search`, {
      headers: this.buildHeaders(),
      params: query,
    });
  }

  /**
   * Convenience helper for test setup: creates a Spartan, asserts HTTP 201, and returns the created DTO.
   */
  async createSpartanAndReturn(payload: SpartanPayload): Promise<SpartanDTO> {
    const response = await this.createSpartan(payload);
    expect(response.status(), 'Expected 201 Created from POST /api/v2/spartans').toBe(201);
    const body = (await response.json()) as ResponseWrapper<SpartanDTO>;
    expect(body.data).toBeTruthy();
    return body.data;
  }

  /**
   * Convenience helper to safely extract Spartan list from GET /api/v2/spartans or /search.
   */
  async parseSpartanList(response: APIResponse): Promise<SpartanDTO[]> {
    const body = (await response.json()) as ResponseWrapper<SpartanDTO[] | SpartanDTOList>;
    if (Array.isArray(body.data)) {
      return body.data;
    }
    if (body.data && 'spartanList' in body.data) {
      return body.data.spartanList;
    }
    return [];
  }
}
