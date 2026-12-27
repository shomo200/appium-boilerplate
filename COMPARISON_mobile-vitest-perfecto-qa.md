# השוואה: `mobile-vitest-perfecto-qa` מול הפרויקט הקיים

מבוסס על קריאת כל 19 הקבצים בתיקייה (כ-570 שורות קוד). **לא הרצתי** את התיקייה החדשה: אין בה `node_modules` ולא `package-lock.json`, והלוקייטורים בה הם placeholders. מה שמסומן "לא אומת" הוא הנחה מקריאת קוד בלבד.

## 1. מה זו התיקייה החדשה

Framework מוכן ל-Matrix של מכשירים ב-Perfecto, עם Vitest רגיל (בלי ה-WDIO runner) ו-`remote()` של WebdriverIO 9 שנקרא מתוך fixture של Vitest. היא כוללת מטריצת מכשירים, דיווח ל-Perfecto Smart Reporting, Allure, סקריפט העלאת APK/IPA ו-workflow ל-CI.

התיקייה היא פרויקט נפרד (`package.json` משלה), והפרויקט הקיים לא מתייחס אליה בשום מקום (לא ב-`package.json`, `tsconfig.json` או `biome.json`). ה-`lint` של הפרויקט הקיים לא בודק אותה.

## 2. האם יש יתרון בתיקייה החדשה? כן, בעיקר ברמת ארכיטקטורה

| # | יתרון | איפה | הערה |
|---|---|---|---|
| 1 | **מטריצת מכשירים מוגדרת בקובץ** | `src/config/devices.json`, `devices.ts` | כל מכשיר: platform, יצרן, דגם (regex), גרסה, תגיות, `enabled`. סינון לפי `TARGET_DEVICES` או `DEVICE_TAG`. אצלנו מכשיר = קובץ config נפרד. |
| 2 | **הרצה מקבילית על כמה מכשירים** | `vitest.config.ts` | `projects` אחד לכל מכשיר, `maxWorkers` לפי `CLOUD_MAX_DEVICES`, `fileParallelism`. |
| 3 | **Sharding ו-retry ב-CI** | `vitest.config.ts`, ה-workflow | `retry: 1` ב-CI, `--shard=N/M`. |
| 4 | **דיווח ל-Perfecto Smart Reporting** | `core/perfecto.reporter.ts` | `testStart`/`stepStart`/`stepEnd`/`testEnd`, תגיות, `customFields`, קישור ל-report. אצלנו אין. |
| 5 | **דוחות Allure** | `core/step.ts`, `vitest.config.ts` | steps, צילום מסך בכשל, פרמטרים של מכשיר, היסטוריה ב-CI. |
| 6 | **העלאת APK/IPA ל-Repository מהקוד** | `scripts/upload-perfecto.ts` | העלאה דרך API עם `artifactLocator`, `override` ותגיות. אצלנו ה-APK הועלה ידנית. |
| 7 | **Page Object עם fallback selectors** | `core/base.page.ts`, `selector.types.ts` | כמה סלקטורים לאלמנט לפי פלטפורמה, `withRetry`, `isVisible`. |
| 8 | **Steps כשכבה נפרדת** | `steps/auth.steps.ts` | הטסט קורא ל-`authSteps.loginWithCredentials`, בלי לוקייטורים בטסט. |
| 9 | **משתמש בדיקה לכל מכשיר** | `config/test-data.ts` | מיפוי `deviceKey` למשתמש, עם `TEST_USERS_JSON` ל-CI. מועיל כשמריצים במקביל, כדי שמכשירים לא יתנגשו על אותו חשבון. |
| 10 | **Jitter בפתיחת session** | `mobile.fixture.ts` | השהיה אקראית עד 1.5 שניות, מפחיתה עומס בפתיחה מקבילית. |
| 11 | **WebdriverIO 9 קורא את `ELEMENT` הישן** | `package.json` | **אימתתי בקוד:** ב-`webdriverio@9.33.1` הפונקציה `getElementFromResponse` מחזירה `res.ELEMENT` אם קיים. אצלנו, ב-WebdriverIO 10.2.0, היא קוראת רק את מפתח ה-W3C, ולכן נזקקנו ל-`transformResponse`. סימן שהתיקייה החדשה כנראה לא נתקלת בבעיה הזו. לא אומת בריצה. |

## 3. מה שונה בקונפיגורציה

| נושא | התיקייה החדשה | הפרויקט הקיים |
|---|---|---|
| WebdriverIO | `webdriverio ^9.4.0`, שימוש ישיר ב-`remote()` | `@wdio/cli` 10.2 עם ה-runner |
| Vitest | Vitest רגיל עם `vitest run` | `@wdio/vitest-framework` (`framework: 'vitest'`) |
| Globals | `driver` מגיע מ-fixture | `driver`, `$`, `$$`, `expect` גלובליים של WDIO |
| TypeScript | `^5.7.2`, `module: NodeNext` | `^7.0.2`, `moduleResolution: bundler` |
| Node | 22 | 24 (`engines >=24.22.1`) |
| Lint/Format | אין | Biome + `tsc`, `npm run lint` |
| בחירת מכשיר | `devices.json` + env (`TARGET_DEVICES`, `DEVICE_TAG`) | קובץ config נפרד לכל יעד (אמיתי/וירטואלי/iOS) |
| מכשיר | `manufacturer` / `model` (regex) / `platformVersion` בתוך `perfecto:options` | אמיתי: `appium:udid`. וירטואלי: `perfecto:useVirtualDevice`, `perfecto:manufacturer`, `perfecto:model`, `perfecto:platformVersion` כ-capabilities ברמה העליונה |
| אפליקציה | `appium:app` מ-env (`CLOUD_ANDROID_APP_ID`) | `appium:app` עם `PUBLIC:app.apk` (דריסה ב-`PERFECTO_APP`) |
| משתני סביבה | `PERFECTO_CLOUD_NAME`, `PERFECTO_SECURITY_TOKEN` | `PERFECTO_CLOUD`, `PERFECTO_TOKEN` (+ `PERFECTO_DEVICE_ID`, `PERFECTO_IOS_DEVICE_ID`, `PERFECTO_APP*`) |
| `.env` | אין טעינה. נדרש `export` ידני | נטען אוטומטית ב-`wdio.shared.perfecto.conf.ts` |
| בדיקת טוקן | אין | זורק שגיאה אם `PERFECTO_TOKEN` חסר |
| Timeouts | `testTimeout 180s`, `hookTimeout 120s`, `connectionRetryCount 2`, `openDeviceTimeout 10` | `waitforTimeout 45s`, `connectionRetryTimeout 120s`, `connectionRetryCount 3`, `newCommandTimeout 240` |
| דוחות | default + JSON + Allure | spec reporter (ב-Vitest הפלט מגיע מ-Vitest עצמו) |
| `.gitignore` | `reports/`, `builds/*`, `test-users.json`, `.env` | `.env` ו-`.env.*` |

## 4. מה שונה בתבנית ההרצה והחיבור

| נושא | התיקייה החדשה | הפרויקט הקיים |
|---|---|---|
| פתיחת session | **session לכל טסט** (fixture `driver` בנפרד לכל `test`) | session לכל קובץ spec, והטסטים חולקים אותו |
| סיום session | `testEnd` ואז `deleteSession` ב-teardown | ה-runner מנהל |
| הרצה | `npm run test:cloud` (`vitest run`) | `npm test` / `npm run android.app.vitest` (`wdio run ...`) |
| מבנה טסט | `appTest(...)` עם fixtures: `authSteps`, `testUser`, `driver` | `describe`/`test` מ-`vitest` עם page helpers |
| מבנה קוד | `core/` + `pages/` + `steps/` + `fixtures/` | `login.page.ts` בלבד |
| פעולה על אלמנט | `el.click()`, `setValue`, `waitForDisplayed` (תלוי ב-WDIO 9) | אותו דבר, אחרי `transformResponse` |
| העלאת אפליקציה | סקריפט `upload-perfecto.ts` ו-workflow | ידנית ב-UI של Perfecto |
| CI | workflow בתיקייה | אין workflow לטסטים (מחקנו את הישנים) |

## 5. בעיות וסיכונים בתיקייה החדשה (מקריאת קוד)

1. **Workflow במקום שגוי.** `.github/workflows/` בתוך תיקיית משנה. GitHub מריץ workflows רק מהשורש של ה-repo.
2. **`npm ci` ב-CI ייכשל.** אין `package-lock.json`.
3. **כל הלוקייטורים והנתונים הם placeholders.** `com.example.app`, `~email-input`, `qa@example.com`, `Password123!`. זה לא Discount. ובמסך הלוגאין שלנו יש שלושה שדות (תעודת זהות, סיסמה, קוד מזהה) ולא email/password.
4. **ברירת מחדל של משתמש בדיקה.** אם אין מיפוי, המערכת משתמשת ב-`qa@example.com` / `Password123!` בלי שגיאה. זה עלול להסתיר שמשתמש לא הוגדר.
5. **`testEnd` עלול לדווח כשל תמיד.** ה-fixture קורא ל-`task.result?.state` אחרי `use(driver)`. ב-teardown של Vitest ייתכן שהמצב עוד לא עודכן (לא אומת).
6. **session לכל טסט.** במכשיר הפיזי שלנו ה-splash לוקח כדקה. עם session לכל טסט, כל טסט ישלם את זה.
7. **אין תמיכה ב-`udid` וב-`useVirtualDevice`.** המכשירים נבחרים לפי יצרן/דגם/גרסה. לא ניתן להצמיד למכשיר מסוים כמו `64240DLCR005EE` או לבקש Virtual Device.
8. **מבנה ה-capabilities לא אומת.** הדגם והיצרן בתוך `perfecto:options` שונה ממה שעובד אצלנו (עליון `perfecto:*`). צריך לבדוק מול Perfecto.
9. **Endpoint של ההעלאה לא אומת.** `https://{cloud}.app.perfectomobile.com/repository/api/v1/artifacts` עם `Perfecto-Authorization`. ה-cloud שלנו הוא `discountqa.perfectomobile.com`, ויש לוודא מה הכתובת הנכונה.
10. **אין הגנה על נעילת חשבון.** הטסט "invalid credentials" שולח משתמש בלי הגבלה, והמדיניות אצלנו עדיין לא ידועה.
11. **Allure CLI:** הפקודות `allure generate ... --clean` ו-`allure open` ב-`allure ^3.0.0` לא אומתו.
12. **הנחות על `step`.** `perfecto.reporter` משתמש ב-`execute('perfecto:report:...')` עם מערך. לא אומת שה-cloud שלנו מקבל את הפורמט.

## 6. מה יש בפרויקט הקיים ואין בתיקייה החדשה

| נושא | פירוט |
|---|---|
| **חיבור מאומת לאפליקציית Discount** | `PUBLIC:app.apk` מותקן ומופעל. החבילה `com.ideomobile.discount.stage`. אומת על מכשיר פיזי ועל Virtual. |
| **לוקייטורים אמיתיים של מסך הלוגאין** | `LoginButton`, `text_input_edit_text_layout` (לפי סדר), `forgetPasswordButton`, `forgetIdentifyCode`. אומתו ב-page source. |
| **תיקון ה-`ELEMENT`** | `transformResponse` ב-`wdio.shared.perfecto.conf.ts`, שמאפשר `click`/`setValue` ב-WDIO 10. |
| **מכשיר פיזי לפי `udid`** | `PERFECTO_DEVICE_ID`, `PERFECTO_IOS_DEVICE_ID`. |
| **Virtual Device** | Pixel 10, Android 17 (`perfecto:useVirtualDevice`). עולה, אך נתקע ב-splash. |
| **iOS** | קונפיגים וטסטי smoke. |
| **שלוש סביבות הרצה** | Mocha (`tests/e2e`), Cucumber (`tests-cucumber`), Vitest (`tests-vitest`). |
| **Vitest כברירת מחדל** | `npm test` מריץ את `android.app.vitest`. |
| **טעינת `.env` ובדיקת טוקן** | טעינה אוטומטית, ושגיאה ברורה אם חסר. |
| **הסתרת טוקן בלוגים** | ה-`securityToken` מוחלף ב-`***`. |
| **Biome + `tsc`** | `npm run lint` עובר על כל הקוד. |
| **Node 24 + TypeScript 7** | מתועד ב-`UPGRADE_NODE24_TS7.md`. |
| **תיעוד** | `README.md`, `ARCHITECTURE.md`, יומן שדרוג. |
| **כל התלויות מותקנות ונעולות** | `package-lock.json`, והטסטים רצו בפועל. |
| **ניקוי** | הוסרו הקוד והתשתיות של ספקים אחרים (BrowserStack, Sauce, LambdaTest וכו'). |

## 7. המלצה

התיקייה החדשה לא תחליף של הקיים, אלא **שכבת ארגון נוספת** שאפשר לאמץ בהדרגה. לא מומלץ להעתיק אותה כמות שהיא.

מומלץ לשקול לאמץ מתוכה, אחרי התאמה:
1. מטריצת מכשירים (`devices.json`) עם תגיות, כשנגיע להרצה על כמה מכשירים.
2. דיווח ל-Perfecto Smart Reporting, אחרי בדיקה שה-cloud מקבל את הפקודות.
3. סקריפט העלאת APK, אחרי אימות ה-endpoint.
4. מבנה Page + Steps לטסטי הלוגאין.
5. Allure, אם נדרש דוח מקובץ.

לא מומלץ: session לכל טסט, ה-workflow כפי שהוא, והלוקייטורים וה-placeholders.

אם בכל זאת רוצים לעבוד בגישת התיקייה החדשה (Vitest רגיל + `remote()`), כדאי להכין תחילה ריצה אחת על Discount עם WDIO 9, כדי לאמת שהחיבור ל-Perfecto עובד איתה לפני שמשקיעים בהמשך.
