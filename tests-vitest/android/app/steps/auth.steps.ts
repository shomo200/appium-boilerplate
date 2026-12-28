import { step } from '../../../support/step.js';
import { type Field, LoginPage } from '../pages/login.page.js';

const FIELDS: Field[] = ['id', 'password', 'code'];

export class AuthSteps {
    private readonly loginPage = new LoginPage();

    // The splash screen on the real device takes about a minute.
    openLoginScreen(timeout = 180 * 1000) {
        return step('Wait for the login screen', () => this.loginPage.waitUntilLoaded(timeout));
    }

    verifyLoginFormIsEmpty() {
        return step('Verify the login form is empty', async () => {
            for (const field of FIELDS) {
                expect(await this.loginPage.valueOf(field)).toBe('');
                expect(await this.loginPage.isLabelShown(field)).toBe(true);
            }
            expect(await this.loginPage.loginButtonText()).toBe('כניסה לחשבון שלי');
            expect(await this.loginPage.isForgotPasswordShown()).toBe(true);
            expect(await this.loginPage.isForgotCodeShown()).toBe(true);
        });
    }

    enter(field: Field, value: string) {
        return step(`Enter the ${field} field`, () => this.loginPage.fill(field, value));
    }

    verifyFieldValue(field: Field, value: string) {
        return step(`Verify the ${field} field holds the entered value`, async () => {
            expect(await this.loginPage.valueOf(field)).toBe(value);
        });
    }

    // A password field may show its value masked, so only a change from empty is checked.
    verifyFieldIsFilled(field: Field) {
        return step(`Verify the ${field} field is filled`, async () => {
            expect(await this.loginPage.valueOf(field)).not.toBe('');
        });
    }
}
