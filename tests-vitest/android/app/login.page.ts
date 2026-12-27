const APP_ID = 'com.ideomobile.discount.stage:id/';

// The three input fields share one resource-id and are told apart by their order on the screen.
const FIELD_INDEX = { id: 0, password: 1, code: 2 } as const;
export type Field = keyof typeof FIELD_INDEX;

const inputs = () => $$(`id=${APP_ID}text_input_edit_text_layout`);

export const loginButton = () => $(`id=${APP_ID}LoginButton`);
export const forgotPasswordLink = () => $(`id=${APP_ID}forgetPasswordButton`);
export const forgotCodeLink = () => $(`id=${APP_ID}forgetIdentifyCode`);

// The splash screen on the real device takes about a minute.
export const waitForLoginScreen = (timeout: number) => loginButton().waitForDisplayed({ timeout });

export const fillField = async (field: Field, value: string) => {
    await (await inputs())[FIELD_INDEX[field]].setValue(value);
};

export const fieldText = async (field: Field) => (await inputs())[FIELD_INDEX[field]].getText();
