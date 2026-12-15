import type { Locator, Page } from '@playwright/test';

/** Top navigation bar, shared by every page. */
export class Header {
  readonly accountMenuButton: Locator;
  readonly basketButton: Locator;
  readonly openSearchButton: Locator;
  readonly searchInput: Locator;

  constructor(private readonly page: Page) {
    this.accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    this.openSearchButton = page.getByRole('button', { name: 'Open search' });
    this.searchInput = page.locator('#searchQuery input');
  }

  async search(term: string): Promise<void> {
    await this.openSearchButton.click();
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  /** Opens the account menu and returns the item that shows the signed-in email. */
  async openAccountMenu(): Promise<Locator> {
    await this.accountMenuButton.click();
    return this.page.getByRole('menuitem', { name: 'Go to user profile' });
  }
}
