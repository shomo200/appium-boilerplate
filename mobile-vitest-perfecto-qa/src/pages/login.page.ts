import { BasePage } from '../core/base.page.js';
import type { LocatorInput } from '../core/selector.types.js';

export class LoginPage extends BasePage {
  private readonly selectors: Record<string, LocatorInput> = {
    emailInput: '~email-input',
    passwordInput: {
      android: [
        'id=com.example.app:id/input_password',
        'android=new UiSelector().description("password-input")',
      ],
      ios: [
        '-ios predicate string:name == "password-input" AND type == "XCUIElementTypeSecureTextField"',
      ],
      common: ['~password-input'],
    },
    submitButton: {
      android: [
        'id=com.example.app:id/btn_sign_in',
        'android=new UiSelector().textMatches("(?i)sign in|log in")',
      ],
      ios: [
        '~login-button',
        '-ios class chain:**/XCUIElementTypeButton[`label == "Sign In" OR label == "Log In"`]',
      ],
    },
    homeScreen: '~home-screen',
    errorBanner: {
      android: ['id=com.example.app:id/banner_error', '~login-error-banner'],
      ios: ['~login-error-banner'],
    },
  };

  async enterEmail(email: string): Promise<void> {
    await this.typeText(this.selectors.emailInput, email);
  }

  async enterPassword(password: string): Promise<void> {
    await this.typeText(this.selectors.passwordInput, password);
  }

  async submit(): Promise<void> {
    await this.tap(this.selectors.submitButton);
  }

  async isHomeDisplayed(): Promise<boolean> {
    return this.isVisible(this.selectors.homeScreen, 10_000);
  }

  async hasErrorBanner(): Promise<boolean> {
    return this.isVisible(this.selectors.errorBanner);
  }
}
