import { config as perfectoConfig } from '../perfecto/wdio.android.virtual.perfecto.conf.js';

// Connection, capabilities and credentials come from the Perfecto config. Only the framework and specs differ.
export const config: WebdriverIO.Config = {
    ...perfectoConfig,

    framework: 'vitest',
    specs: ['../../tests-vitest/android/*.spec.ts'],
};
