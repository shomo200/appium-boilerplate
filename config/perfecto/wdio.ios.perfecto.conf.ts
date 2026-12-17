import { config as baseConfig } from './wdio.shared.perfecto.conf.js';

export const config: WebdriverIO.Config = {
    ...baseConfig,

    specs: ['../../tests/e2e/perfecto-ios/**/*.spec.ts'],

    capabilities: [
        {
            platformName: 'iOS',
            'wdio:maxInstances': 1,
            'appium:automationName': 'XCUITest',
            'appium:udid': process.env.PERFECTO_IOS_DEVICE_ID || '00008150-001124342678C01C',
            // No app is installed, the built-in Settings app is only used to verify the connection
            'appium:bundleId': 'com.apple.Preferences',
            'appium:newCommandTimeout': 240,
            'perfecto:options': {
                securityToken: process.env.PERFECTO_TOKEN,
            },
        },
    ],
};
