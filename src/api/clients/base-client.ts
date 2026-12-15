import { test, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  data?: unknown;
  params?: Record<string, string | number>;
}

/**
 * Thin wrapper over Playwright's APIRequestContext.
 *
 * - Adds the bearer token when the client is authenticated.
 * - Records every endpoint it calls as a test annotation, which feeds the
 *   endpoint coverage report (see scripts/build-metrics.mjs).
 */
export abstract class BaseClient {
  constructor(
    protected readonly request: APIRequestContext,
    protected token?: string,
  ) {}

  withToken(token: string): this {
    this.token = token;
    return this;
  }

  /**
   * @param endpoint Catalog id of the endpoint, e.g. `POST /api/Users`.
   *                 Must match an entry in coverage/endpoints.json.
   * @param url      Concrete URL with path parameters already resolved.
   */
  protected async send(
    method: Method,
    endpoint: string,
    url: string,
    options: RequestOptions = {},
  ): Promise<APIResponse> {
    recordEndpoint(endpoint);
    return this.request.fetch(url, {
      method,
      data: options.data,
      params: options.params,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : undefined,
    });
  }
}

/** Parses and validates a response body against a contract schema. */
export async function parse<S extends z.ZodTypeAny>(
  response: APIResponse,
  schema: S,
): Promise<z.infer<S>> {
  const body: unknown = await response.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(
      `Contract violation for ${response.url()}:\n${JSON.stringify(result.error.issues, null, 2)}`,
    );
  }
  return result.data;
}

function recordEndpoint(endpoint: string): void {
  let info;
  try {
    info = test.info();
  } catch {
    return; // called outside a test (e.g. global setup)
  }
  const already = info.annotations.some((a) => a.type === 'endpoint' && a.description === endpoint);
  if (!already) info.annotations.push({ type: 'endpoint', description: endpoint });
}
