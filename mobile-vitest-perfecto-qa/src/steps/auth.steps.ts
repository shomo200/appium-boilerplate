import { expect } from 'vitest';
import type { Browser } from 'webdriverio';
import type { PerfectoReporter } from '../core/perfecto.reporter.js';
import { step } from '../core/step.js';
import { LoginPage } from '../pages/login.page.js';

export class AuthSteps {
  private readonly loginPage: LoginPage;

  constructor(
    private readonly driver: Browser,
    private readonly perfecto?: PerfectoReporter
  ) {
    this.loginPage = new LoginPage(driver);
  }

  async loginWithCredentials(email: string, password: string): Promise<void> {
    await step(
      this.driver,
      `Log in as ${email}`,
      async () => {
        await this.loginPage.enterEmail(email);
        await this.loginPage.enterPassword(password);
        await this.loginPage.submit();
      },
      this.perfecto
    );
  }

  async verifyHomeLoaded(): Promise<void> {
    await step(
      this.driver,
      'Verify home screen is displayed',
      async () => {
        expect(await this.loginPage.isHomeDisplayed()).toBe(true);
      },
      this.perfecto
    );
  }

  async verifyLoginFailed(): Promise<void> {
    await step(
      this.driver,
      'Verify login error banner is displayed',
      async () => {
        expect(await this.loginPage.hasErrorBanner()).toBe(true);
      },
      this.perfecto
    );
  }
}
