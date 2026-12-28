// Perfecto vendor capabilities, so that the capabilities in the configs are type-checked.
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'perfecto:options'?: { securityToken?: string };
            'perfecto:platformVersion'?: string;
            'perfecto:manufacturer'?: string;
            'perfecto:model'?: string;
            'perfecto:useVirtualDevice'?: boolean;
            'wdio:deviceKey'?: string;
        }
    }
}

export {};
