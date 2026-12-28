import { buildCapabilities, getActiveDeviceKeys } from '../devices/devices.js';
import { config as baseConfig } from '../perfecto/wdio.shared.perfecto.conf.js';

// One capability per device from config/devices/devices.json, so every device runs the specs in parallel.
export const config: WebdriverIO.Config = {
    ...baseConfig,

    framework: 'vitest',
    specs: ['../../tests-vitest/android/app/**/*.spec.ts'],
    maxInstances: Number(process.env.CLOUD_MAX_DEVICES ?? 4),
    capabilities: getActiveDeviceKeys().map(buildCapabilities),

    reporters: [
        [
            'allure',
            {
                outputDir: 'reports/allure-results',
                disableWebdriverStepsReporting: true,
                disableWebdriverScreenshotsReporting: true,
            },
        ],
    ],

    vitestOpts: {
        retry: process.env.CI ? 1 : 0,
        setupFiles: [`${import.meta.dirname}/../../tests-vitest/support/setup.ts`],
    },
};
