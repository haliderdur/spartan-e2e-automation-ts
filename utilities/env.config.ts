import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function parseNumberEnv(key: string, fallback: number): number {
  const raw = process.env[key];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const envConfig = {
  baseUrl: (process.env.BASE_URL || 'https://spartan-app-new-nonsecure.onrender.com').replace(/\/+$/, ''),
  apiUsername: process.env.API_USERNAME || '',
  apiPassword: process.env.API_PASSWORD || '',
  apiToken: process.env.API_TOKEN || '',
  defaultTimeout: parseNumberEnv('DEFAULT_TIMEOUT', 30_000),
  navigationTimeout: parseNumberEnv('NAVIGATION_TIMEOUT', 30_000),
  apiTimeout: parseNumberEnv('API_TIMEOUT', 15_000),
  warmupTimeout: parseNumberEnv('WARMUP_TIMEOUT', 60_000),
} as const;
