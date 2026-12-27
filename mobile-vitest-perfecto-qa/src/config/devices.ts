import rawDevices from './devices.json' with { type: 'json' };

export interface DeviceProfile {
  enabled: boolean;
  tags: string[];
  platformName: 'Android' | 'iOS';
  automationName: 'UiAutomator2' | 'XCUITest';
  manufacturer?: string;
  model?: string;
  deviceName?: string;
  osVersion: string;
  appEnvVar: string;
}

export const DEVICE_MATRIX = rawDevices as Record<string, DeviceProfile>;

export function getActiveDeviceKeys(): string[] {
  const explicitKeys = process.env.TARGET_DEVICES
    ?.split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  if (explicitKeys && explicitKeys.length > 0) {
    return explicitKeys;
  }

  const tagFilter = process.env.DEVICE_TAG?.trim();

  return Object.entries(DEVICE_MATRIX)
    .filter(([, profile]) => profile.enabled)
    .filter(([, profile]) => !tagFilter || profile.tags.includes(tagFilter))
    .map(([key]) => key);
}
