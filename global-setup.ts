import { request } from '@playwright/test';
import { envConfig } from './utilities/env.config';

async function globalSetup(): Promise<void> {
  const apiContext = await request.newContext({
    baseURL: envConfig.baseUrl,
  });

  try {
    const response = await apiContext.get('/api/v2/hello', {
      timeout: envConfig.warmupTimeout,
    });
    if (!response.ok()) {
      console.warn(`Warmup healthcheck returned HTTP ${response.status()}`);
    }
  } catch (error) {
    console.warn(`Warmup healthcheck failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    await apiContext.dispose();
  }
}

export default globalSetup;
