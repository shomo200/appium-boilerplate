import type { Browser, ChainablePromiseElement } from 'webdriverio';
import type { LocatorInput } from './selector.types.js';

export abstract class BasePage {
  constructor(protected readonly driver: Browser) {}

  private getCandidates(locator: LocatorInput): string[] {
    if (typeof locator === 'string') {
      return [locator];
    }

    const platformSpecific = this.driver.isAndroid
      ? locator.android ?? []
      : locator.ios ?? [];

    return [...platformSpecific, ...(locator.common ?? [])];
  }

  protected async resolveElement(
    locator: LocatorInput,
    timeout = 15_000
  ): Promise<ChainablePromiseElement> {
    const candidates = this.getCandidates(locator);

    if (candidates.length === 0) {
      throw new Error(
        `No selectors configured for platform: ${this.driver.isAndroid ? 'Android' : 'iOS'}`
      );
    }

    if (candidates.length === 1) {
      const el = await this.driver.$(candidates[0]);
      await el.waitForExist({ timeout });
      return el;
    }

    const deadline = Date.now() + timeout;
    const probeTimeout = Math.max(1_000, Math.floor(timeout / candidates.length));

    while (Date.now() < deadline) {
      for (const selector of candidates) {
        try {
          const el = await this.driver.$(selector);
          if (await el.isExisting()) {
            return el;
          }
        } catch {
          // Try next fallback selector
        }
      }
      await this.driver.pause(Math.min(300, probeTimeout));
    }

    throw new Error(
      `Element not found after ${timeout}ms. Tried selectors: ${candidates.join(' -> ')}`
    );
  }

  protected async tap(locator: LocatorInput, timeout = 15_000): Promise<void> {
    await this.withRetry(async () => {
      const el = await this.resolveElement(locator, timeout);
      await el.waitForDisplayed({ timeout });
      await el.waitForEnabled({ timeout });
      await el.click();
    });
  }

  protected async typeText(
    locator: LocatorInput,
    value: string,
    timeout = 15_000
  ): Promise<void> {
    await this.withRetry(async () => {
      const el = await this.resolveElement(locator, timeout);
      await el.waitForDisplayed({ timeout });
      await el.clearValue();
      await el.setValue(value);
    });
  }

  protected async isVisible(locator: LocatorInput, timeout = 5_000): Promise<boolean> {
    try {
      const el = await this.resolveElement(locator, timeout);
      await el.waitForDisplayed({ timeout });
      return true;
    } catch {
      return false;
    }
  }

  private async withRetry<T>(action: () => Promise<T>, retries = 2): Promise<T> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        return await action();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await this.driver.pause(500);
        }
      }
    }
    throw lastError;
  }
}
