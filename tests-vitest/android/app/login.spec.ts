import { beforeEach, describe, test } from 'vitest';
import { getTestUser } from '../../../config/test-users.js';
import { currentDeviceKey } from '../../support/device.js';
import { AuthSteps } from './steps/auth.steps.js';

describe('Discount app, login screen,', () => {
    const auth = new AuthSteps();

    // Each test starts from the login screen, because every test can run in its own session.
    beforeEach(() => auth.openLoginScreen(), 4 * 60 * 1000);

    test('should show the three empty fields and the login button', { timeout: 60 * 1000 }, async () => {
        await auth.verifyLoginFormIsEmpty();
    });

    test('should fill the ID field', { timeout: 60 * 1000 }, async () => {
        const user = getTestUser(currentDeviceKey());

        await auth.enter('id', user.id);

        await auth.verifyFieldValue('id', user.id);
    });

    test('should fill the password field', { timeout: 60 * 1000 }, async () => {
        const user = getTestUser(currentDeviceKey());

        await auth.enter('password', user.password);

        await auth.verifyFieldIsFilled('password');
    });
});
