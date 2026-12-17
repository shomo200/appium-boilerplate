import { existsSync } from 'node:fs';
import { config as baseConfig } from '../wdio.shared.conf.js';

if (existsSync('.env')) {
    process.loadEnvFile('.env');
}

const CLOUD_NAME = process.env.PERFECTO_CLOUD || 'discountqa';

if (!process.env.PERFECTO_TOKEN) {
    throw new Error('PERFECTO_TOKEN is not set. Export it in your shell before running.');
}

export const config: WebdriverIO.Config = {
    ...baseConfig,

    protocol: 'https',
    hostname: `${CLOUD_NAME}.perfectomobile.com`,
    port: 443,
    path: '/nexperience/perfectomobile/wd/hub',
};
