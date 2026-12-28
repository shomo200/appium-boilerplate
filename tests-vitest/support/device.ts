// Set by config/devices/devices.ts as the "wdio:deviceKey" capability.
export const currentDeviceKey = (): string => driver.requestedCapabilities?.['wdio:deviceKey'] ?? 'unknown-device';
