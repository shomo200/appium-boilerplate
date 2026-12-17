describe('Perfecto cloud, connection smoke test,', () => {
    it('should open a session on the real device and interact with it', async function (this: Mocha.Context) {
        this.timeout(3 * 60 * 1000);

        expect(driver.sessionId).toBeTruthy();
        console.log(`[PERFECTO] sessionId: ${driver.sessionId}`);
        console.log(`[PERFECTO] capabilities: ${JSON.stringify(driver.capabilities)}`);

        const packageName = await driver.getCurrentPackage();
        expect(packageName).toBe('com.android.settings');

        const pageSource = await driver.getPageSource();
        expect(pageSource.length).toBeGreaterThan(0);

        await driver.takeScreenshot();

        await driver.pressKeyCode(3); // HOME
        expect(await driver.getCurrentPackage()).not.toBe('com.android.settings');
    });
});
