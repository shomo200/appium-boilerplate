import { config as mochaConfig } from '../perfecto/wdio.ios.perfecto.conf.js';

// Connection, capabilities and credentials come from the Mocha config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...mochaConfig,

    framework: 'cucumber',
    specs: ['../../tests-cucumber/ios/features/**/*.feature'],
    cucumberOpts: {
        import: [`${import.meta.dirname}/../../tests-cucumber/ios/steps/**/*.ts`],
        timeout: 3 * 60 * 1000,
    },
};
