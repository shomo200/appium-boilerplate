import { Given, Then } from '@wdio/cucumber-framework';

Given('a Perfecto session is open', () => {
    expect(driver.sessionId).toBeTruthy();
    console.log(`[PERFECTO] sessionId: ${driver.sessionId}`);
});

Given('the session capabilities are logged', () => {
    console.log(
        `[PERFECTO] capabilities: ${JSON.stringify(driver.capabilities, (key, value) => (key === 'securityToken' ? '***' : value))}`,
    );
});

Then('the page source is not empty', async () => {
    const pageSource = await driver.getPageSource();
    expect(pageSource.length).toBeGreaterThan(0);
});

Then('a screenshot is taken', async () => {
    await driver.takeScreenshot();
});
