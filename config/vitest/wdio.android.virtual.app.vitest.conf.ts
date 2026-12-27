import { config as appConfig } from '../perfecto/wdio.android.virtual.app.perfecto.conf.js';

// Connection, capabilities and credentials come from the app Mocha config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...appConfig,

    framework: 'vitest',
    specs: ['../../tests-vitest/android/app/**/*.spec.ts'],
};
