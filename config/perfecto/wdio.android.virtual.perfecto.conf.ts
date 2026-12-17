import { config as baseConfig } from './wdio.shared.perfecto.conf.js';

export const config: WebdriverIO.Config = {
    ...baseConfig,

    specs: ['../../tests/e2e/perfecto/**/*.spec.ts'],

    capabilities: [
        {
            platformName: 'Android',
            'wdio:maxInstances': 1,
            'appium:automationName': 'UiAutomator2',
            'perfecto:platformVersion': '17',
            'perfecto:manufacturer': 'Google',
            'perfecto:model': 'pixel 10',
            'perfecto:useVirtualDevice': true,
            // No app is installed, a built-in system app is only used to verify the connection
            'appium:appPackage': 'com.android.settings',
            'appium:appActivity': 'com.android.settings.Settings',
            'appium:appWaitActivity': '*',
            'appium:newCommandTimeout': 240,
            'perfecto:options': {
                securityToken: process.env.PERFECTO_TOKEN,
            },
        },
    ],
};
