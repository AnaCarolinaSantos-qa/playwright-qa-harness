import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class BasketPage extends BasePage {
  protected readonly path = '/#/basket';
  readonly heading: Locator;
  readonly items: Locator;
  readonly totalPrice: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1, name: /Your Basket/ });
    this.items = page
      .getByRole('table')
      .getByRole('row')
      .filter({ has: page.getByRole('cell') });
    this.totalPrice = page.getByText(/Total Price:/);
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  item(productName: string): Locator {
    return this.items.filter({ hasText: productName });
  }
}
