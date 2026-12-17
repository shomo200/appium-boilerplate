import { config as baseConfig } from "./wdio.android.app.conf.js";

// OPTIONAL: two emulators at once. NOT the default (use `npm run android.app` for one device).
// Needs about 8GB of free RAM for the two emulators alone; on this 15GB machine it froze the computer.
// Reuse everything (APK, app activity, timeouts) from the single-device config
const [singleDevice] = baseConfig.capabilities as WebdriverIO.Capabilities[];

export const config: WebdriverIO.Config = {
    ...baseConfig,

    // ============
    // Capabilities
    // ============
    // Every spec file runs on EVERY capability, so each test runs on both devices in parallel.
    // Start the emulators first, with a fixed port so the UDID is stable:
    //   emulator -avd Pixel_7 -port 5554
    //   emulator -avd Pixel_8_Pro -port 5556
    capabilities: [
        {
            ...singleDevice,
            "appium:deviceName": "Pixel_7",
            "appium:udid": "emulator-5554",
            // Each session needs its own ports, otherwise the second session fails to start
            "appium:systemPort": 8201,
            "appium:chromedriverPort": 9515,
        },
        {
            ...singleDevice,
            "appium:deviceName": "Pixel_8_Pro",
            "appium:udid": "emulator-5556",
            "appium:systemPort": 8202,
            "appium:chromedriverPort": 9516,
        },
    ],
};
