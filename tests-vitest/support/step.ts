import allure from '@wdio/allure-reporter';
import { Status } from 'allure-js-commons';
import { reportStepEnd, reportStepStart } from './perfecto.reporter.js';

const attachScreenshot = async (name: string) => {
    try {
        allure.addAttachment(name, Buffer.from(await driver.takeScreenshot(), 'base64'), 'image/png');
    } catch {
        // The session may already be gone.
    }
};

// A step shows up in the Allure report and in the Perfecto Smart Report; a failed step also gets a screenshot.
export const step = async <T>(title: string, body: () => Promise<T>): Promise<T> => {
    allure.startStep(title);
    await reportStepStart(title);
    try {
        const result = await body();
        await reportStepEnd(`Completed: ${title}`);
        allure.endStep(Status.PASSED);
        return result;
    } catch (error) {
        await attachScreenshot(`Failure - ${title}`);
        await reportStepEnd(`Failed: ${title}`);
        allure.endStep(Status.FAILED);
        throw error;
    }
};
