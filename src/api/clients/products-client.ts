import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base-client';

export class ProductsClient extends BaseClient {
  list(): Promise<APIResponse> {
    return this.send('GET', 'GET /api/Products', '/api/Products');
  }

  search(query: string): Promise<APIResponse> {
    return this.send('GET', 'GET /rest/products/search', '/rest/products/search', {
      params: { q: query },
    });
  }

  reviews(productId: number): Promise<APIResponse> {
    return this.send(
      'GET',
      'GET /rest/products/{id}/reviews',
      `/rest/products/${productId}/reviews`,
    );
  }
}
