import allure from '@wdio/allure-reporter';
import { afterEach, beforeEach } from 'vitest';
import { DEVICE_MATRIX } from '../../config/devices/devices.js';
import { currentDeviceKey } from './device.js';
import { reportTestEnd, reportTestStart } from './perfecto.reporter.js';

// A fresh session for every test except the first, which already has the session opened for the spec file.
const SESSION_PER_TEST = process.env.SESSION_PER_TEST !== 'false';
let sessionInUse = false;

beforeEach(async ({ task }) => {
    if (SESSION_PER_TEST && sessionInUse) {
        await driver.reloadSession();
    }
    sessionInUse = true;

    const deviceKey = currentDeviceKey();
    const profile = DEVICE_MATRIX[deviceKey];

    await reportTestStart({
        name: `[${deviceKey}] ${task.name}`,
        tags: [deviceKey, ...(profile ? [profile.platformName.toLowerCase(), ...profile.tags] : [])],
        customFields: { deviceKey },
    });

    allure.addArgument('Device', deviceKey);
    const reportUrl = (driver.capabilities as Record<string, unknown>).testGridReportUrl;
    if (typeof reportUrl === 'string') {
        allure.addLink(reportUrl, 'Perfecto Smart Report');
        console.log(`[PERFECTO] report: ${reportUrl}`);
    }
});

// The test state is not final inside afterEach, so a failure is detected from its errors.
afterEach(async ({ task }) => {
    const [error] = task.result?.errors ?? [];
    await reportTestEnd(!error, error?.message);
});
