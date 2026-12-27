import { describe } from 'vitest';
import { appTest } from '../src/fixtures/mobile.fixture.js';

describe('Mobile Authentication Flows', () => {
  appTest('logs in with device-isolated test account', async ({ authSteps, testUser }) => {
    await authSteps.loginWithCredentials(testUser.email, testUser.password);
    await authSteps.verifyHomeLoaded();
  });

  appTest('displays error banner on invalid credentials', async ({ authSteps }) => {
    await authSteps.loginWithCredentials('invalid@example.com', 'wrong-password');
    await authSteps.verifyLoginFailed();
  });
});
