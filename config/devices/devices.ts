import rawDevices from './devices.json' with { type: 'json' };
import { appCapabilities } from '../perfecto/perfecto-app.capabilities.js';

export interface DeviceProfile {
    enabled: boolean;
    tags: string[];
    platformName: 'Android' | 'iOS';
    automationName: 'UiAutomator2' | 'XCUITest';
    udid?: string;
    udidEnvVar?: string;
    virtual?: boolean;
    manufacturer?: string;
    model?: string;
    osVersion?: string;
}

export const DEVICE_MATRIX = rawDevices as Record<string, DeviceProfile>;

// TARGET_DEVICES (comma separated keys) wins and also runs disabled devices. Otherwise the enabled devices, filtered by DEVICE_TAG.
export const getActiveDeviceKeys = (): string[] => {
    const explicit = process.env.TARGET_DEVICES?.split(',')
        .map((key) => key.trim())
        .filter(Boolean);

    if (explicit?.length) {
        const unknown = explicit.filter((key) => !DEVICE_MATRIX[key]);
        if (unknown.length) {
            throw new Error(`Unknown device key(s) in TARGET_DEVICES: ${unknown.join(', ')}`);
        }
        return explicit;
    }

    const tag = process.env.DEVICE_TAG?.trim();
    const keys = Object.entries(DEVICE_MATRIX)
        .filter(([, profile]) => profile.enabled && (!tag || profile.tags.includes(tag)))
        .map(([key]) => key);

    if (!keys.length) {
        throw new Error(`No enabled device matches DEVICE_TAG="${tag ?? ''}" in config/devices/devices.json`);
    }
    return keys;
};

export const buildCapabilities = (deviceKey: string): WebdriverIO.Capabilities => {
    const profile = DEVICE_MATRIX[deviceKey];
    const udid = (profile.udidEnvVar && process.env[profile.udidEnvVar]) || profile.udid;

    return {
        platformName: profile.platformName,
        // One session per device at a time, a real device cannot be opened twice.
        'wdio:maxInstances': 1,
        'wdio:deviceKey': deviceKey,
        'appium:automationName': profile.automationName,
        ...(udid ? { 'appium:udid': udid } : {}),
        ...(profile.virtual ? { 'perfecto:useVirtualDevice': true } : {}),
        ...(profile.manufacturer ? { 'perfecto:manufacturer': profile.manufacturer } : {}),
        ...(profile.model ? { 'perfecto:model': profile.model } : {}),
        ...(profile.osVersion ? { 'perfecto:platformVersion': profile.osVersion } : {}),
        ...appCapabilities,
        'appium:newCommandTimeout': 240,
        'perfecto:options': {
            securityToken: process.env.PERFECTO_TOKEN,
        },
    };
};
