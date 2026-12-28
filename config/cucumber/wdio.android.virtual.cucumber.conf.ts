import { config as perfectoConfig } from '../perfecto/wdio.android.virtual.perfecto.conf.js';

// Connection, capabilities and credentials come from the Perfecto config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...perfectoConfig,

    framework: 'cucumber',
    specs: ['../../tests-cucumber/android/features/**/*.feature'],
    cucumberOpts: {
        import: [`${import.meta.dirname}/../../tests-cucumber/android/steps/**/*.ts`],
        timeout: 3 * 60 * 1000,
    },
};
