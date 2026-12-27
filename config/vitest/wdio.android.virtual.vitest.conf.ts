import { config as mochaConfig } from '../perfecto/wdio.android.virtual.perfecto.conf.js';

// Connection, capabilities and credentials come from the Mocha config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...mochaConfig,

    framework: 'vitest',
    specs: ['../../tests-vitest/android/*.spec.ts'],
};
