import { Given, Then, When } from '@wdio/cucumber-framework';

const SETTINGS = 'com.android.settings';

// The root node of the UiAutomator2 page source carries the foreground package.
// `driver.getCurrentPackage()` and `driver.pressKeyCode()` are not used: WebdriverIO 10 sends them as
// `mobile: ...` commands, which Perfecto does not implement.
const foregroundPackage = async () => {
    const source = await driver.getPageSource();
    return source.match(/<hierarchy[^>]*>\s*<[^>]*\bpackage="([^"]*)"/)?.[1];
};

const leftSettings = (timeout: number) =>
    driver.waitUntil(async () => (await foregroundPackage()) !== SETTINGS, {
        timeout,
        interval: 1000,
        timeoutMsg: 'The device is still in Settings after pressing HOME',
    });

// Real devices accept the Perfecto key command; the virtual devices ignore it but accept an adb keyevent.
const pressHome = async () => {
    await driver.execute('mobile:presskey', { keySequence: 'HOME' });
    try {
        await leftSettings(5000);
    } catch {
        await driver.execute('mobile: shell', { command: 'input', args: ['keyevent', '3'] });
        await leftSettings(15000);
    }
};

Given('a Perfecto session is open', () => {
    expect(driver.sessionId).toBeTruthy();
    console.log(`[PERFECTO] sessionId: ${driver.sessionId}`);
});

Given('the session capabilities are logged', () => {
    console.log(
        `[PERFECTO] capabilities: ${JSON.stringify(driver.capabilities, (key, value) => (key === 'securityToken' ? '***' : value))}`,
    );
});

Then('the foreground app is Settings', async () => {
    expect(await foregroundPackage()).toBe(SETTINGS);
});

Then('a screenshot is taken', async () => {
    await driver.takeScreenshot();
});

When('the HOME key is pressed and the device leaves Settings', async () => {
    await pressHome();
});
