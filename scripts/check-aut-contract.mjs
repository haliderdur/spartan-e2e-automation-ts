import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const baseUrl = (process.env.BASE_URL || 'https://spartan-app-new-nonsecure.onrender.com').replace(/\/+$/, '');
const warmupTimeout = Number(process.env.WARMUP_TIMEOUT) || 60_000;

const EXPECTED_ENDPOINTS = [
  'GET /api/v2/hello',
  'GET /api/v2/spartans',
  'POST /api/v2/spartans',
  'GET /api/v2/spartans/{id}',
  'PUT /api/v2/spartans/{id}',
  'PATCH /api/v2/spartans/{id}',
  'DELETE /api/v2/spartans/{id}',
  'GET /api/v2/spartans/search',
];

const EXPECTED_SCHEMAS = {
  SpartanDTO: ['id', 'name', 'gender', 'phone'],
  SpartanPartialUpdateDTO: ['name', 'gender', 'phone'],
  ResponseWrapper: ['message', 'totalElement', 'data'],
  ExceptionWrapper: ['message', 'httpStatus', 'localDateTime', 'errorCount', 'validationExceptions'],
};

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const start = Date.now();
  console.log(`[aut:check] Warming up ${baseUrl}/api/v2/hello (timeout: ${warmupTimeout}ms)...`);
  const helloRes = await fetchWithTimeout(`${baseUrl}/api/v2/hello`, warmupTimeout);
  const helloBody = await helloRes.text();
  if (!helloRes.ok) {
    throw new Error(`Healthcheck failed with HTTP ${helloRes.status}: ${helloBody}`);
  }
  console.log(`[aut:check] Healthcheck OK (${helloRes.status}) in ${Date.now() - start}ms: "${helloBody.trim()}"`);

  console.log(`[aut:check] Fetching OpenAPI spec from ${baseUrl}/v3/api-docs...`);
  const docsRes = await fetchWithTimeout(`${baseUrl}/v3/api-docs`, 30_000);
  if (!docsRes.ok) {
    throw new Error(`OpenAPI fetch failed with HTTP ${docsRes.status}`);
  }
  const spec = await docsRes.json();

  const liveEndpoints = new Set();
  for (const [routePath, methods] of Object.entries(spec.paths || {})) {
    for (const method of Object.keys(methods)) {
      liveEndpoints.add(`${method.toUpperCase()} ${routePath}`);
    }
  }

  const missingEndpoints = EXPECTED_ENDPOINTS.filter((ep) => !liveEndpoints.has(ep));
  const extraEndpoints = [...liveEndpoints].filter((ep) => !EXPECTED_ENDPOINTS.includes(ep));

  const schemas = spec.components?.schemas || {};
  const schemaDrift = [];
  for (const [schemaName, expectedFields] of Object.entries(EXPECTED_SCHEMAS)) {
    const liveProps = Object.keys(schemas[schemaName]?.properties || {});
    if (liveProps.length === 0) {
      schemaDrift.push(`${schemaName}: missing from OpenAPI schemas`);
      continue;
    }
    const missingFields = expectedFields.filter((f) => !liveProps.includes(f));
    const extraFields = liveProps.filter((f) => !expectedFields.includes(f));
    if (missingFields.length > 0 || extraFields.length > 0) {
      schemaDrift.push(
        `${schemaName}: missing=[${missingFields.join(', ')}] extra=[${extraFields.join(', ')}]`,
      );
    }
  }

  console.log(`[aut:check] Live endpoints (${liveEndpoints.size}): ${[...liveEndpoints].sort().join(', ')}`);
  if (missingEndpoints.length === 0 && extraEndpoints.length === 0 && schemaDrift.length === 0) {
    console.log('[aut:check] CONTRACT_PARITY: OK (matches HANDOFF.md & types/spartan.types.ts)');
    return;
  }

  console.warn('[aut:check] CONTRACT_DRIFT_DETECTED:');
  if (missingEndpoints.length > 0) console.warn(`  Missing endpoints: ${missingEndpoints.join(', ')}`);
  if (extraEndpoints.length > 0) console.warn(`  New endpoints: ${extraEndpoints.join(', ')}`);
  for (const drift of schemaDrift) console.warn(`  Schema drift -> ${drift}`);
  process.exitCode = 2;
}

main().catch((err) => {
  console.error(`[aut:check] ERROR: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
