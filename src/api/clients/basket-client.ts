import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base-client';

export class BasketClient extends BaseClient {
  get(basketId: number): Promise<APIResponse> {
    return this.send('GET', 'GET /rest/basket/{id}', `/rest/basket/${basketId}`);
  }

  addItem(basketId: number, productId: number, quantity = 1): Promise<APIResponse> {
    return this.send('POST', 'POST /api/BasketItems', '/api/BasketItems', {
      data: { BasketId: String(basketId), ProductId: productId, quantity },
    });
  }

  updateItem(itemId: number, quantity: number): Promise<APIResponse> {
    return this.send('PUT', 'PUT /api/BasketItems/{id}', `/api/BasketItems/${itemId}`, {
      data: { quantity },
    });
  }

  removeItem(itemId: number): Promise<APIResponse> {
    return this.send('DELETE', 'DELETE /api/BasketItems/{id}', `/api/BasketItems/${itemId}`);
  }
}
