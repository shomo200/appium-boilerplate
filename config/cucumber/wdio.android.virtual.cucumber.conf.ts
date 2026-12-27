import { config as mochaConfig } from '../perfecto/wdio.android.virtual.perfecto.conf.js';

// Connection, capabilities and credentials come from the Mocha config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...mochaConfig,

    framework: 'cucumber',
    specs: ['../../tests-cucumber/android/features/**/*.feature'],
    cucumberOpts: {
        import: [`${import.meta.dirname}/../../tests-cucumber/android/steps/**/*.ts`],
        timeout: 3 * 60 * 1000,
    },
};
