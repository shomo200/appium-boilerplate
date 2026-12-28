import { BasePage } from '../../../support/base.page.js';

const PKG = 'com.ideomobile.discount.stage';
const inApp = `android=new UiSelector().packageName("${PKG}")`;

const byText = (text: string) => `${inApp}.text("${text}")`;
const editText = (index: number) => `${inApp}.className("android.widget.EditText").instance(${index})`;

const FIELDS = {
    id: editText(0),
    password: editText(1),
    code: editText(2),
} as const;
export type Field = keyof typeof FIELDS;

// Compose keeps the EditText text empty and exposes the label as a content-desc on a child view.
const LABELS: Record<Field, string> = { id: 'תעודת זהות', password: 'סיסמה', code: 'קוד מזהה' };

export class LoginPage extends BasePage {
    private readonly loginButton = byText('כניסה לחשבון שלי');
    private readonly forgotPassword = byText('שכחתי סיסמה');
    private readonly forgotCode = byText('שכחתי קוד מזהה');

    async waitUntilLoaded(timeout: number) {
        await (await this.find(this.loginButton, timeout)).waitForDisplayed({ timeout });
    }

    async fill(field: Field, value: string) {
        await (await this.find(FIELDS[field])).setValue(value);
    }

    async valueOf(field: Field) {
        return (await this.find(FIELDS[field])).getText();
    }

    loginButtonText() {
        return this.textOf(this.loginButton);
    }

    isLabelShown(field: Field) {
        return this.isVisible(`${inApp}.description("${LABELS[field]}")`);
    }

    isForgotPasswordShown() {
        return this.isVisible(this.forgotPassword);
    }

    isForgotCodeShown() {
        return this.isVisible(this.forgotCode);
    }
}
