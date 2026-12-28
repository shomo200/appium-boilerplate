import { beforeEach, describe, test } from 'vitest';
import { AuthSteps } from './steps/auth.steps.js';

describe('temporary failure check,', () => {
    const auth = new AuthSteps();
    beforeEach(() => auth.openLoginScreen(), 4 * 60 * 1000);

    test('should fail on a wrong value', { timeout: 60 * 1000 }, async () => {
        await auth.verifyFieldValue('id', 'this-value-is-wrong');
    });
});
