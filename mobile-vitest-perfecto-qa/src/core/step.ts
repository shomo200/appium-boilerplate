import * as allure from 'allure-js-commons';
import { ContentType } from 'allure-js-commons';
import type { Browser } from 'webdriverio';
import type { PerfectoReporter } from './perfecto.reporter.js';

export async function step<T>(
  driver: Browser,
  title: string,
  body: () => Promise<T>,
  perfecto?: PerfectoReporter
): Promise<T> {
  return allure.step(title, async () => {
    await perfecto?.stepStart(title);
    try {
      const result = await body();
      await perfecto?.stepEnd(`Completed: ${title}`);
      return result;
    } catch (error) {
      try {
        const base64Png = await driver.takeScreenshot();
        await allure.attachment(
          `Failure - ${title}`,
          Buffer.from(base64Png, 'base64'),
          ContentType.PNG
        );
      } catch {
        // Ignore if session already terminated
      }
      throw error;
    }
  });
}
