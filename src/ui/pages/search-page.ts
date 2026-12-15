import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

/** Product listing, used both for the home page and search results. */
export class SearchPage extends BasePage {
  protected readonly path = '/#/search';
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.getByRole('main').getByRole('article');
  }

  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async addToBasket(productName: string): Promise<void> {
    await this.productCard(productName).getByRole('button', { name: 'Add to Basket' }).click();
  }

  productNames(): Locator {
    return this.productCards.locator('.item-name');
  }
}
