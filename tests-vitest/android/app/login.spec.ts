import { beforeAll, describe, test } from 'vitest';
import {
    fieldText,
    fillField,
    forgotCodeLink,
    forgotPasswordLink,
    loginButton,
    waitForLoginScreen,
} from './login.page.js';

describe('Discount app, login screen,', () => {
    beforeAll(() => waitForLoginScreen(3 * 60 * 1000), 4 * 60 * 1000);

    test('should show the three empty fields and the login button', { timeout: 60 * 1000 }, async () => {
        expect(await fieldText('id')).toBe('תעודת זהות');
        expect(await fieldText('password')).toBe('סיסמה');
        expect(await fieldText('code')).toBe('קוד מזהה');
        expect(await loginButton().getText()).toBe('כניסה');
        expect(await forgotPasswordLink().isDisplayed()).toBe(true);
        expect(await forgotCodeLink().isDisplayed()).toBe(true);
    });

    test('should fill the ID field', { timeout: 60 * 1000 }, async () => {
        await fillField('id', '123456789');

        expect(await fieldText('id')).toBe('123456789');
        expect(await fieldText('password')).toBe('סיסמה');
    });

    test('should fill the password field', { timeout: 60 * 1000 }, async () => {
        await fillField('password', 'Aa123456');

        expect(await fieldText('id')).toBe('123456789');
        expect(await fieldText('password')).not.toBe('סיסמה');
    });
});
