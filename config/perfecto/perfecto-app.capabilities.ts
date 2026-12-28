// Capabilities for installing and launching the app from the Perfecto repository, shared by the real and virtual devices.
const appPackage = process.env.PERFECTO_APP_PACKAGE;
const appActivity = process.env.PERFECTO_APP_ACTIVITY;

export const appCapabilities = {
    // The real devices only accept the uppercase repository prefix (PUBLIC:), "Public:" fails.
    'appium:app': process.env.PERFECTO_APP || 'PUBLIC:android.apk',
    // Optional: only needed when the session does not launch the app by itself.
    ...(appPackage ? { 'appium:appPackage': appPackage } : {}),
    ...(appActivity ? { 'appium:appActivity': appActivity } : {}),
    'appium:appWaitActivity': '*',
    'appium:autoGrantPermissions': true,
    'appium:noReset': false,
};
