// A locator is one selector or a list of fallbacks, tried in order.
export type Locator = string | string[];

export abstract class BasePage {
    protected async find(locator: Locator, timeout = 15_000) {
        const candidates = [locator].flat();
        let found: WebdriverIO.Element | undefined;

        await driver.waitUntil(
            async () => {
                for (const selector of candidates) {
                    const element = await $(selector);
                    if (await element.isExisting()) {
                        found = element;
                        return true;
                    }
                }
                return false;
            },
            {
                timeout,
                interval: 500,
                timeoutMsg: `Element not found within ${timeout}ms. Tried: ${candidates.join(' | ')}`,
            },
        );

        return found as WebdriverIO.Element;
    }

    protected async tap(locator: Locator, timeout = 15_000) {
        const element = await this.find(locator, timeout);
        await element.waitForDisplayed({ timeout });
        await element.click();
    }

    protected async isVisible(locator: Locator, timeout = 5_000) {
        try {
            const element = await this.find(locator, timeout);
            return await element.isDisplayed();
        } catch {
            return false;
        }
    }

    protected async textOf(locator: Locator) {
        return (await this.find(locator)).getText();
    }
}
