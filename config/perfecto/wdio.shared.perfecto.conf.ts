import { existsSync } from 'node:fs';
import { config as baseConfig } from '../wdio.shared.conf.js';

if (existsSync('.env')) {
    process.loadEnvFile('.env');
}

const CLOUD_NAME = process.env.PERFECTO_CLOUD || 'discountqa';

const W3C_ELEMENT_KEY = 'element-6066-11e4-a52e-4f735466cecf';

// Perfecto answers with the legacy `ELEMENT` key and WebdriverIO 10 only reads the W3C one.
const addW3cElementKey = (value: unknown) => {
    if (Array.isArray(value)) {
        value.forEach(addW3cElementKey);
    } else if (value && typeof value === 'object') {
        const element = value as Record<string, unknown>;
        if (typeof element.ELEMENT === 'string' && !(W3C_ELEMENT_KEY in element)) {
            element[W3C_ELEMENT_KEY] = element.ELEMENT;
        }
    }
};

if (!process.env.PERFECTO_TOKEN) {
    throw new Error('PERFECTO_TOKEN is not set. Export it in your shell before running.');
}

export const config: WebdriverIO.Config = {
    ...baseConfig,

    protocol: 'https',
    hostname: `${CLOUD_NAME}.perfectomobile.com`,
    port: 443,
    path: '/nexperience/perfectomobile/wd/hub',

    transformResponse: (response) => {
        addW3cElementKey((response.body as { value?: unknown } | undefined)?.value);
        return response;
    },
};
