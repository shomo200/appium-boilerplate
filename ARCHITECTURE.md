# ארכיטקטורת הפרויקט

פרויקט אוטומציה למובייל ולדפדפן, מבוסס WebdriverIO, Appium, Mocha ו-TypeScript. אותם טסטים רצים מקומית או בענן (Perfecto, Sauce, BrowserStack, LambdaTest, TestingBot).

## זרימה כללית

```
npm run <script>  ->  config/*.conf.ts  ->  WebdriverIO  ->  Appium / Cloud Hub  ->  מכשיר
                          |                    |
                  (capabilities + specs)    tests/specs/*.spec.ts
                                                 |
                                       screenobjects / pageobjects
                                                 |
                                         allure-results -> allure-report
```

1. סקריפט ב-`package.json` בוחר קובץ הגדרות (פלטפורמה וסביבה).
2. הקובץ יורש מ-`wdio.shared.conf.ts` ומוסיף capabilities, specs ושירותים.
3. WebdriverIO פותח session מול Appium מקומי או מול ה-Hub של הענן.
4. הטסט משתמש ב-Screen/Page Objects כדי לאתר אלמנטים ולבצע פעולות.
5. התוצאות נכתבות ל-`allure-results`, ואפשר להפיק מהן דוח.

## מבנה תיקיות

| תיקייה | אחריות |
|---|---|
| `config/` | קבצי הגדרה לפי פלטפורמה וסביבה (Android/iOS, אפליקציה/דפדפן) |
| `config/<ספק ענן>/` | הגדרות ספציפיות לענן: `perfecto`, `saucelabs`, `browserstack`, `lambdatest`, `testingbot` |
| `tests/specs/` | טסטים של אפליקציית הדמו (`app.*`) ושל דפדפן (`browser.*`) |
| `tests/e2e/` | טסטים עצמאיים: `perfecto`, `perfecto-ios` (בדיקות חיבור) |
| `tests/screenobjects/` | Screen Objects של האפליקציה, כולל `components/` לרכיבים משותפים (TabBar, Picker, Alert, Carousel) |
| `tests/pageobjects/` | Page Objects של דפי web (טפסים, checkbox, dynamic) |
| `tests/features/`, `tests/steps/` | תרחישי Cucumber (`.feature`) והמימוש שלהם |
| `tests/helpers/` | כלים משותפים: `Utils`, `Constants`, `WebView`, `Biometrics` |
| `apps/` | קבצי האפליקציות (APK/ZIP) להרצה מקומית |
| `scripts/` | סקריפטי עזר, למשל העלאת אפליקציות ל-Sauce Storage |
| `allure-results/`, `allure-report/` | תוצאות גולמיות ודוח HTML |
| `logs/` | לוגים של Appium |
| `docs/` | תיעוד: FAQ וטיפים |

## קבצים חשובים

- `package.json`: כל פקודות ההרצה, למשל `android.app`, `ios.app`, `android.perfecto`, `ios.perfecto`, `android.perfecto.virtual`.
- `config/wdio.shared.conf.ts`: הגדרות בסיס משותפות (Mocha, timeouts, reporter, `baseUrl`).
- `config/wdio.shared.local.appium.conf.ts`: הרצה מקומית עם שירות Appium ודוח Allure.
- `config/perfecto/wdio.shared.perfecto.conf.ts`: חיבור ל-Hub של Perfecto וטעינת `.env`.
- `config/perfecto/wdio.*.perfecto.conf.ts`: מכשיר פיזי Android, מכשיר פיזי iOS ומכשיר וירטואלי.
- `tests/screenobjects/AppScreen.ts`: מחלקת בסיס של כל ה-Screens.
- `tests/pageobjects/page.ts`: מחלקת בסיס של דפי ה-web.
- `.env`: משתני סביבה לענן (`PERFECTO_CLOUD`, `PERFECTO_TOKEN`, `PERFECTO_DEVICE_ID`, `PERFECTO_IOS_DEVICE_ID`). הקובץ ב-`.gitignore`.
- `tsconfig.json`, `.eslintrc.cjs`: הגדרות TypeScript ו-lint.

## מבנה קובצי ההגדרות

```
wdio.shared.conf.ts                  (בסיס)
 |- wdio.shared.local.appium.conf.ts (מקומי: Appium + Allure)
 |   |- wdio.android.app.conf.ts / wdio.ios.app.conf.ts / *.browser.conf.ts
 |- perfecto/wdio.shared.perfecto.conf.ts (ענן)
 |   |- wdio.android.perfecto.conf.ts / wdio.ios.perfecto.conf.ts / wdio.android.virtual.perfecto.conf.ts
 |- saucelabs/, browserstack/, lambdatest/, testingbot/ (כל אחד עם shared משלו)
```

## פקודות הרצה

כל הפקודות מורצות מתיקיית הפרויקט.

### הרצה מקומית (Appium מקומי)

**אימולטור Android, אפליקציית הדמו: מתקינה את ה-APK מ-`apps/` ומריצה את `app.*.spec.ts`**

```bash
npm run android.app
```

**אימולטור Android, מכשירים מרובים: מריצה את אפליקציית הדמו בהגדרת multi-device**

```bash
npm run android.app.multi
```

**אימולטור Android, Cucumber: מריצה את קבצי `.feature` מ-`tests/features`**

```bash
npm run android.app.cucumber
```

**אימולטור Android, דפדפן: מריצה את `browser.*.spec.ts` בדפדפן של Android**

```bash
npm run android.browser
```

**סימולטור iOS, אפליקציית הדמו (נדרש Mac): מריצה את `app.*.spec.ts`**

```bash
npm run ios.app
```

**סימולטור iOS, דפדפן: מריצה את `browser.*.spec.ts` ב-Safari**

```bash
npm run ios.browser
```

**דפדפן דסקטופ: מריצה את טסטי הדפדפן במחשב המקומי**

```bash
npm run browser
```

### Perfecto (דורש `.env` עם טוקן)

**מכשיר Android פיזי: פותחת session על `PERFECTO_DEVICE_ID` ומריצה בדיקת חיבור**

```bash
npm run android.perfecto
```

**מכשיר iOS פיזי: פותחת session על `PERFECTO_IOS_DEVICE_ID` ומריצה בדיקת חיבור**

```bash
npm run ios.perfecto
```

**מכשיר Android וירטואלי: מקצה מכשיר לפי יצרן, דגם וגרסה ומריצה בדיקת חיבור**

```bash
npm run android.perfecto.virtual
```

### ענן אחר

**Sauce Labs, אימולטור Android (US): מריצה את אפליקציית הדמו על אימולטור בענן**

```bash
npm run android.sauce.emulators.app.us
```

**Sauce Labs, אימולטור Android (EU)**

```bash
npm run android.sauce.emulators.app.eu
```

**Sauce Labs, מכשיר Android אמיתי (US)**

```bash
npm run android.sauce.rdc.app.us
```

**Sauce Labs, מכשיר Android אמיתי (EU)**

```bash
npm run android.sauce.rdc.app.eu
```

**Sauce Labs, סימולטור iOS (US)**

```bash
npm run ios.sauce.simulators.app.us
```

**Sauce Labs, סימולטור iOS (EU)**

```bash
npm run ios.sauce.simulators.app.eu
```

**BrowserStack, Android: מריצה את אפליקציית הדמו**

```bash
npm run android.browserstack.app
```

**LambdaTest, Android אמיתי, אפליקציה**

```bash
npm run android.lt.app.realdevice
```

**LambdaTest, Android אמיתי, דפדפן**

```bash
npm run android.lt.browser.realdevice
```

**LambdaTest, אימולטור Android, דפדפן**

```bash
npm run android.lt.browser.emulator
```

**LambdaTest, iOS אמיתי, דפדפן**

```bash
npm run ios.lt.browser.realdevice
```

**LambdaTest, סימולטור iOS, דפדפן**

```bash
npm run ios.lt.browser.simulator
```

**TestingBot, Android: מריצה את אפליקציית הדמו**

```bash
npm run android.testingbot.app
```

### דוחות ובדיקות

**מפיקה דוח HTML מתוך `allure-results`**

```bash
npm run allure:generate
```

**פותחת את הדוח בדפדפן**

```bash
npm run allure:open
```

**בודקת את קוד `config` ו-`tests`**

```bash
npm run lint
```

## כללי עבודה

- לוגיקה של אלמנטים ופעולות נמצאת ב-Screen/Page Objects ולא בתוך הטסט.
- טסט חדש נקרא לפי התבנית `app.*.spec.ts` או `browser.*.spec.ts` כדי שיילקח בקובץ ההגדרות המתאים.
- סודות (טוקנים) נשמרים רק ב-`.env` ולא נכנסים ל-git.
- ספק ענן חדש מוסיפים כתיקייה חדשה ב-`config/` עם קובץ shared וסקריפט ב-`package.json`.


