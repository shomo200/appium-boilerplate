// The root node of the UiAutomator2 page source carries the foreground package.
const currentAppPackage = async () => {
    const source = await driver.getPageSource();
    return source.match(/<hierarchy[^>]*>\s*<[^>]*\bpackage="([^"]*)"/)?.[1];
};

describe('Discount app from the Perfecto repository, first run,', () => {
    it('should install and launch the app', async function (this: Mocha.Context) {
        this.timeout(5 * 60 * 1000);

        expect(driver.sessionId).toBeTruthy();
        console.log(`[PERFECTO] sessionId: ${driver.sessionId}`);

        const expected = process.env.PERFECTO_APP_PACKAGE;
        const current = await currentAppPackage();
        console.log(`[APP] foreground package: ${current}`);

        expect(current).toBeTruthy();
        expect(current).not.toBe('com.android.settings');
        if (expected) {
            expect(current).toBe(expected);
        }

        await driver.takeScreenshot();
    });
});
