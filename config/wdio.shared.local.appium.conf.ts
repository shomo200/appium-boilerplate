import { rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { config as baseConfig } from './wdio.shared.conf.js';

const ALLURE_RESULTS_DIR = 'allure-results';
const ALLURE_REPORT_DIR = 'allure-report';

export const config: Omit<WebdriverIO.Config, 'capabilities'> = {
    ...baseConfig,

    //
    // =======
    // Reports
    // =======
    //
    reporters: [
        ...baseConfig.reporters || [],
        [
            'allure',
            {
                outputDir: ALLURE_RESULTS_DIR,
                // Every WebDriver call as a step makes the report unreadable
                disableWebdriverStepsReporting: true,
                // Screenshots taken in the hooks below are attached to the report
                disableWebdriverScreenshotsReporting: false,
            },
        ],
    ],

    //
    // ======
    // Appium
    // ======
    //
    services: [
        ...baseConfig.services || [],
        [
            'appium',
            {
                // This will use the globally installed version of Appium
                // command: 'appium',
                args: {
                    // This is needed to tell Appium that we can execute local ADB commands
                    // and to automatically download the latest version of ChromeDriver
                    relaxedSecurity: true,
                    // Write the Appium logs to a file in the root of the directory
                    log: './logs/appium.log',
                },
            },
        ],
    ],
    before: async () => {
        // Only update the setting for Android, this is needed to reduce the timeout for the UiSelector locator strategy,
        // which is also used in certain tests, so it will not wait for 10 seconds if it can't find an element
        if (driver.isAndroid){
            await driver.updateSettings({
                // This reduces the timeout for the UiUiSelector from 10 seconds to 3 seconds
                waitForSelectorTimeout: 3 * 1000
            });
        }
    },
    // Runs once, before the workers start: remove old results so the report only shows this run
    onPrepare: () => {
        rmSync(ALLURE_RESULTS_DIR, { recursive: true, force: true });
        rmSync(ALLURE_REPORT_DIR, { recursive: true, force: true });
    },
    // Mocha: attach a screenshot to the report when a test fails
    afterTest: async (_test, _context, { passed }) => {
        if (!passed) {
            await browser.takeScreenshot();
        }
    },
    // Cucumber: same, per step
    afterStep: async (_step, _scenario, { passed }) => {
        if (!passed) {
            await browser.takeScreenshot();
        }
    },
    // Runs once, after all workers are done: build the HTML report. A failure here must not fail the test run
    onComplete: () => {
        const result = spawnSync(
            'npx',
            ['allure', 'generate', ALLURE_RESULTS_DIR, '--clean', '-o', ALLURE_REPORT_DIR],
            { stdio: 'inherit' },
        );

        if (result.status !== 0) {
            console.warn('Allure report could not be generated, check that the tests produced results');
        }
    },
};
