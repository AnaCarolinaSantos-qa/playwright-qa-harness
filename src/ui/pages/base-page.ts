import type { Page } from '@playwright/test';
import { Header } from '../components/header';

export abstract class BasePage {
  readonly header: Header;
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
