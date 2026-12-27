import { test as base, inject } from 'vitest';
import { remote, type Browser } from 'webdriverio';
import * as allure from 'allure-js-commons';
import { DEVICE_MATRIX } from '../config/devices.js';
import { getTestUserForDevice, type TestUser } from '../config/test-data.js';
import { PerfectoReporter } from '../core/perfecto.reporter.js';
import { AuthSteps } from '../steps/auth.steps.js';

type MobileFixtures = {
  driver: Browser;
  perfecto: PerfectoReporter;
  authSteps: AuthSteps;
  testUser: TestUser;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const appTest = base.extend<MobileFixtures>({
  driver: async ({ task }, use) => {
    const deviceKey = inject('deviceKey');
    const profile = DEVICE_MATRIX[deviceKey];

    if (!profile) {
      throw new Error(`Unknown deviceKey "${deviceKey}" in src/config/devices.json`);
    }

    const appId = process.env[profile.appEnvVar];
    if (!appId) {
      throw new Error(`Missing ${profile.appEnvVar} for ${deviceKey}`);
    }

    await sleep(Math.floor(Math.random() * 1500));

    const driver = await remote({
      protocol: 'https',
      hostname: `${process.env.PERFECTO_CLOUD_NAME}.perfectomobile.com`,
      port: 443,
      path: '/nexperience/perfectomobile/wd/hub',
      connectionRetryCount: 2,
      connectionRetryTimeout: 120_000,
      capabilities: {
        platformName: profile.platformName,
        'appium:automationName': profile.automationName,
        'appium:app': appId,
        'perfecto:options': {
          securityToken: process.env.PERFECTO_SECURITY_TOKEN,
          ...(profile.deviceName ? { deviceName: profile.deviceName } : {}),
          ...(profile.manufacturer ? { manufacturer: profile.manufacturer } : {}),
          ...(profile.model ? { model: profile.model } : {}),
          platformVersion: profile.osVersion,
          openDeviceTimeout: 10,
        },
      },
    });

    const perfecto = new PerfectoReporter(driver);
    const allocatedDevice =
      (driver.capabilities as Record<string, string>)['deviceName'] ?? deviceKey;

    await perfecto.testStart({
      name: `[${deviceKey}] ${task.name}`,
      tags: [deviceKey, profile.platformName.toLowerCase(), ...profile.tags],
      customFields: [
        { name: 'deviceKey', value: deviceKey },
        { name: 'allocatedDeviceId', value: allocatedDevice },
      ],
    });

    await allure.parameter('Device Key', deviceKey);
    await allure.parameter('Allocated Device ID', allocatedDevice);
    await allure.parameter('Platform', `${profile.platformName} ${profile.osVersion}`);
    await allure.label('platform', profile.platformName.toLowerCase());

    const reportUrl = await perfecto.getReportUrl();
    if (reportUrl) {
      await allure.link(reportUrl, 'Perfecto Smart Report');
    }

    await use(driver);

    const passed = task.result?.state === 'pass';
    const errorMsg = task.result?.errors?.[0]?.message;
    await perfecto.testEnd(passed, errorMsg);

    await driver.deleteSession();
  },

  perfecto: async ({ driver }, use) => {
    await use(new PerfectoReporter(driver));
  },

  authSteps: async ({ driver, perfecto }, use) => {
    await use(new AuthSteps(driver, perfecto));
  },

  testUser: async ({}, use) => {
    const deviceKey = inject('deviceKey');
    await use(getTestUserForDevice(deviceKey));
  },
});
