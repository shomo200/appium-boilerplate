import { appCapabilities } from './perfecto-app.capabilities.js';
import { config as baseConfig } from './wdio.shared.perfecto.conf.js';

export const config: WebdriverIO.Config = {
    ...baseConfig,

    specs: ['../../tests/e2e/app/**/*.spec.ts'],

    capabilities: [
        {
            platformName: 'Android',
            'wdio:maxInstances': 1,
            'appium:automationName': 'UiAutomator2',
            'appium:udid': process.env.PERFECTO_DEVICE_ID || '64240DLCR005EE',
            ...appCapabilities,
            'appium:newCommandTimeout': 240,
            'perfecto:options': {
                securityToken: process.env.PERFECTO_TOKEN,
            },
        },
    ],
};
