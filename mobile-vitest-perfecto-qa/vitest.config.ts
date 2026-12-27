import { defineConfig } from 'vitest/config';
import { getActiveDeviceKeys } from './src/config/devices.js';

const activeDevices = getActiveDeviceKeys();

export default defineConfig({
  test: {
    testTimeout: 180_000,
    hookTimeout: 120_000,
    pool: 'forks',
    fileParallelism: true,
    maxWorkers: Number(process.env.CLOUD_MAX_DEVICES ?? 4),
    retry: process.env.CI ? 1 : 0,

    reporters: [
      'default',
      'json',
      [
        'allure-vitest/reporter',
        {
          resultsDir: './reports/allure-results',
          globalLabels: [{ name: 'framework', value: 'vitest-webdriverio-perfecto' }],
        },
      ],
    ],
    outputFile: {
      json: './reports/test-results.json',
    },

    projects: activeDevices.map((deviceKey) => ({
      test: {
        name: deviceKey,
        include: ['tests/**/*.spec.ts'],
        sequence: {
          concurrent: false,
        },
        provide: {
          deviceKey,
        },
      },
    })),
  },
});

declare module 'vitest' {
  export interface ProvidedContext {
    deviceKey: string;
  }
}
