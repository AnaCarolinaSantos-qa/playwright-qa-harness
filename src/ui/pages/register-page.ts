import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';
import type { NewUser } from '../../data/user-factory';

export class RegisterPage extends BasePage {
  protected readonly path = '/#/register';
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly securityQuestionSelect: Locator;
  readonly securityAnswerInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByRole('textbox', { name: 'Email address field' });
    this.passwordInput = page.getByRole('textbox', { name: 'Field for the password' });
    this.repeatPasswordInput = page.getByRole('textbox', { name: 'Field to confirm the password' });
    this.securityQuestionSelect = page.getByRole('combobox', {
      name: 'Selection list for the security question',
    });
    this.securityAnswerInput = page.getByRole('textbox', {
      name: 'Field for the answer to the security question',
    });
    this.submitButton = page.getByRole('button', { name: 'Button to complete the registration' });
  }

  /**
   * The security questions are fetched after the form renders. Angular
   * Material's select does not open while it has no options, so clicking it
   * too early is silently ignored. Wait for the data before interacting.
   */
  override async goto(): Promise<void> {
    const questionsLoaded = this.page.waitForResponse(
      (res) => res.url().includes('/api/SecurityQuestions') && res.ok(),
    );
    await super.goto();
    await questionsLoaded;
  }

  async register(user: NewUser, securityQuestion: string): Promise<void> {
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.repeatPasswordInput.fill(user.password);
    await this.securityQuestionSelect.click();
    await this.page.getByRole('option', { name: securityQuestion }).click();
    await this.securityAnswerInput.fill(user.securityAnswer);
    await this.submitButton.click();
  }
}
