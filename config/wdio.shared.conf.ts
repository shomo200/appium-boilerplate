/**
 * Base configuration shared by all the Perfecto configs.
 * All the options: https://webdriver.io/docs/configurationfile
 */
export const config: WebdriverIO.Config = {
    // Overwritten by each Perfecto config.
    specs: [],
    capabilities: [],

    // trace | debug | info | warn | error | silent
    logLevel: 'debug',
    bail: 0,

    // Increased for the cloud devices, they can take longer to respond.
    waitforTimeout: 45000,
    connectionRetryTimeout: 120000,
    connectionRetryCount: 3,

    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 3 * 60 * 1000, // 3min
    },
};
