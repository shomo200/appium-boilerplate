# יומן ביצוע

מבוסס על [UPDATE_REPORT.md](UPDATE_REPORT.md). כל שלב נרשם כאן רק אחרי אימות.

| # | שלב | סטטוס |
|---|---|---|
| 1 | `npm install` ואימות Appium והדרייבר | בוצע |
| 2 | הורדת APK ל-`apps/` | בוצע |
| 3 | עדכון קונפיגורציות Android | בוצע |
| 4 | עדכון `.nvmrc` ו-`package.json` | בוצע |
| 5 | בדיקת טיפוסים (`tsc --noEmit`) | הורץ, 11 שגיאות קיימות שאינן קשורות (ראה שלב 3) |
| 6 | הפעלת אמולטור ואימות `adb` | בוצע |
| 7 | טסט smoke ראשון (`app.login.spec.ts`) | בוצע, 2 עברו |
| 8 | הרצת כל הסוויטה | הורץ: 7 קבצים עברו, 2 נכשלו (ראה שלב 8) |
| 9 | הגדרת שני מכשירים לריצה מקבילה | הוגדר ואומת (טעינת קונפיגורציה בלבד). **לא הורץ טסט על שני המכשירים** (ראה שלב 9) |
| 10 | דוחות Allure בכל הרצה | הוגדר ואומת (טעינת קונפיגורציה והפקת דוח מדומה). **לא הורצו טסטים** (ראה שלב 10) |
| 11 | הרצה סופית: מכשיר אחד, 2 טסטים מושבתים, דוח Allure | **הושלם: 26 עברו, 2 מושבתים, 0 נכשלו, דוח הופק** (ראה שלב 11) |

---

## שלב 1: התקנת תלויות (2026-11-16)

**פקודות:**
- `npm install`: התקין 1866 חבילות מ-`package-lock.json`.
- `npm ls --depth=0`, `npx wdio --version`, `npx appium --version`, `npx appium driver list --installed`: אימות.

**תוצאה מאומתת:**
- `@wdio/cli` `9.22.0`, `@wdio/appium-service` `9.22.0`, `@wdio/mocha-framework` `9.22.0`.
- `appium` `3.1.2` (מקומי), `appium-uiautomator2-driver` `6.7.6`, `typescript` `5.9.3`.
- מתוך תיקיית הפרויקט Appium רואה את הדרייברים `uiautomator2@6.7.6` ו-`xcuitest@10.13.2`. כלומר הסיכון "0 דרייברים" מהדוח נפתר אחרי ההתקנה.

**הערות:**
- `npm install` דיווח על 84 פגיעויות בתלויות (8 קריטיות). לא טופלו, מחוץ להיקף, ולא הורצה `npm audit fix` כדי לא לשנות גרסאות.
- אזהרות `deprecated` (`glob`, `inflight`, `rimraf`, `reflect-metadata`) הן מתלויות עקיפות ואינן חוסמות.

---

## שלב 2: הורדת APK (2026-11-16)

**פקודות:**
- `mkdir -p apps && curl -L --fail -sS -o apps/android.wdio.native.app.v2.0.0.apk <release url>`: יצירת התיקייה והורדה מ-GitHub Releases של `webdriverio/native-demo-app`.
- `unzip -tq`: בדיקה שהארכיון לא פגום.
- `aapt dump badging`: קריאת המניפסט של ה-APK.

**תוצאה מאומתת:**
- `apps/android.wdio.native.app.v2.0.0.apk`, 109,638,443 בייט, תואם בדיוק לגודל המפורסם ב-GitHub.
- `unzip -tq`: "No errors detected".
- Package: `com.wdiodemoapp`, גרסה `2.0.0`, launchable activity: `com.wdiodemoapp.MainActivity`. תואם ל-`PACKAGE_NAME` ב-`Constants.ts` ול-`appWaitActivity` ב-`wdio.android.app.conf.ts`.
- `minSdk 24`, `targetSdk 36`: רץ על Android 14 (API 34) של האמולטורים.

**הערה:** `apps/` כבר ב-`.gitignore`, ולכן ה-APK לא ייכנס ל-git.

---

## שלב 3: עדכון קונפיגורציות Android (2026-11-16)

**החלטות שהתקבלו (ברירות מחדל מהדוח):** אפליקציית הדמו, אמולטור `Pixel_7` שמופעל ידנית עם `-port 5554`, Appium מקומי דרך ה-service של WDIO. ניתן לשנות בהמשך.

**שינויים:**

| קובץ | לפני | אחרי |
|---|---|---|
| `config/wdio.android.app.conf.ts` | `deviceName: Pixel_8_Pro_Android_15_API_35`, `platformVersion: "15.0"` | `deviceName: Pixel_7`, `udid: emulator-5554`, `platformVersion: "14"` |
| `config/wdio.android.app.cucumber.conf.ts` | `Pixel_7_Pro_Android_14_API_34`, `"14.0"`, APK `v1.0.8` | `Pixel_7`, `udid: emulator-5554`, `"14"`, APK `v2.0.0` (כמו הקובץ הראשי) |
| `config/wdio.android.browser.conf.ts` | `Pixel_7_Pro_Android_14_API_34`, `"14.0"` | `Pixel_7`, `udid: emulator-5554`, `"14"` |

לא הוספו `appium:avd`, `systemPort` ו-`autoGrantPermissions`: הרצה על אמולטור יחיד שמופעל ידנית לא צריכה אותם (אפשר להוסיף בהמשך).

**אימות:**
- `grep` על שלושת הקבצים: הערכים החדשים נמצאים במקומם, ושם ה-APK בשני קבצי האפליקציה זהה לקובץ שהורד בשלב 2.
- `npx tsc --noEmit`: אין אף שגיאה בשלושת הקבצים שנערכו.

**שלב 5 (tsc), ממצאים קיימים מראש ובלתי קשורים:** 11 שגיאות בקבצים שלא שונו:
- `node_modules/@wdio/globals`, `expect-webdriverio`, `webdriverio`: טיפוסי ספריות. ב-`tsconfig.json` אין `skipLibCheck`, וגם `puppeteer-core` חסר.
- `config/testingbot/wdio.android.tb.app.conf.ts`: Capability `app` לא מוכר בטיפוס. קובץ ענן שלא רלוונטי.
- `tests/pageobjects/page.ts`: `void | Request` לא מתאים ל-`string`. טסטי דפדפן.

WDIO מריץ TypeScript בלי בדיקת טיפוסים, ולכן הן לא חוסמות הרצה. לא תוקנו, כדי לא להרחיב את ההיקף.

---

## שלב 4: גרסת Node (2026-11-16)

**שינויים:**
- `.nvmrc`: `v20.10.0` ל-`v20.20.2` (הדרייבר `appium-uiautomator2-driver@6.7.6` דורש Node `^20.19.0`).
- `package.json`, `engines.node`: `^16.13.0 || >=18.0.0` ל-`>=20.19.0`.

**אימות:** `package.json` נטען כ-JSON תקין, `.nvmrc` מציג `v20.20.2`, Node המותקן `v20.20.2` עומד בדרישה, ו-`npm ls` בלי בעיות.

---

## שלב 6: הפעלת אמולטור (2026-11-16)

**פקודות:**
- `nohup setsid emulator -avd Pixel_7 -port 5554 -no-snapshot-save > /tmp/emulator_pixel7.log 2>&1 &`: הפעלה ברקע, מנותק מהטרמינל (סגירת הטרמינל לא תוריד אותו). `-port 5554` קובע UDID קבוע, ו-`-no-snapshot-save` מונע שמירת מצב בסגירה.
- `adb wait-for-device` ולולאה על `getprop sys.boot_completed` עד שהוא `1`.

**תוצאה מאומתת:** `boot_completed=1`, `adb devices -l` מציג `emulator-5554 device`, Android `14` (API `34`), `emu avd name` מחזיר `Pixel_7`.

**הערה:** האמולטור רץ ברקע עד שייסגר (`adb -s emulator-5554 emu kill`) או שהמחשב יכבה. בכל הפעלה מחדש יש להריץ אותו שוב.

---

## שלב 7: טסט smoke ראשון (2026-11-16)

**פקודה:** `npm run android.app -- --spec=tests/specs/app.login.spec.ts` (הלוג המלא נשמר ל-`/tmp/wdio_smoke.log`). WDIO מפעיל את Appium המקומי בעצמו, מתקין את ה-APK על האמולטור ומריץ את הטסטים.

**תוצאה מאומתת:**
- `2 passing (23s)`: `should be able login successfully` ו-`should be able sign up successfully`.
- `Spec Files: 1 passed, 1 total`, קוד יציאה `0`.
- `logs/appium.log`: Appium `v3.1.2` יצר `AndroidUiautomator2Driver (v6.7.6)` (הדרייבר המקומי של הפרויקט), ה-Session נוצר עם `udid: emulator-5554`, `platformVersion: 14` וה-APK מ-`apps/`. אין `Could not find a driver`.
- אחרי הריצה פורט 4723 פנוי: ה-service סוגר את Appium בעצמו.

**הערה:** שורות `NoSuchElementError` בלוג (רמת `debug`) הן ניסיונות חיפוש של `waitForDisplayed`, ולא כשלים.

---

## שלב 8: הרצת כל הסוויטה (2026-11-16)

**פקודה:** `npm run android.app > /tmp/wdio_full.log 2>&1` (כל `tests/specs/app*.spec.ts`). הרצה אחת, כ-7:43 דקות. הלוג המלא נשמר ב-`/tmp/wdio_full.log`. התוצאות נקראו מהלוג, ללא הרצה חוזרת.

**תוצאה:** `Spec Files: 7 passed, 2 failed, 9 total`, קוד יציאה `1` (בגלל הכשלים).

| קובץ | תוצאה |
|---|---|
| `app.biometric.login.spec.ts` | עבר (2 טסטים) |
| `app.deep.link.navigation.spec.ts` | עבר (6) |
| `app.drag.and.drop.spec.ts` | עבר (1) |
| `app.forms.spec.ts` | עבר (5) |
| `app.login.spec.ts` | עבר (2) |
| `app.swipe.spec.ts` | **נכשל** (1 עבר, 1 נכשל) |
| `app.tab.bar.navigation.spec.ts` | עבר (6) |
| `app.webview.spec.ts` | **נכשל** (1 עבר, 1 נכשל) |
| `app.webview.xpath.spec.ts` | עבר (2) |

**הכשלים, כפי שנראים בלוג (הסיבה האמיתית עדיין לא נחקרה):**
- `app.swipe.spec.ts`: נכשל הטסט `should be able to swipe horizontal by swiping the carousel from left to right` עם `NoSuchElementError`.
- `app.webview.spec.ts`: בלוג מופיעה השגיאה `WebDriverError: element not interactable`, וגם הודעות `CDP data for 'WEBVIEW_stetho_com.google.android.apps.messaging' cannot be collected` (WebView של אפליקציית ההודעות של גוגל ולא של אפליקציית הדמו).

**ממצאים חיוביים:**
- הטסט הביומטרי (הסיכון הגדול בדוח) עבר על Android 14.
- `app.webview.xpath.spec.ts` עבר, כלומר מעבר להקשר WebView ו-ChromeDriver עובדים (נטען `Chrome/151` של האמולטור).
- הכשלים בשני הקבצים לא קשורים לשינויי הקונפיגורציה, כי הסשן, ה-APK והמכשיר עבדו ב-7 הקבצים האחרים.

---

## שאלות ותשובות במהלך העבודה

**למה לא רואים טרמינל שמריץ Appium? האם Appium בכלל רץ?**
כן, אבל לא כתהליך נפרד. ב-`config/wdio.shared.local.appium.conf.ts` מוגדר `@wdio/appium-service`. בתחילת כל הרצת `npm run android.app` WDIO מפעיל את Appium המקומי (גרסה `3.1.2`, דרייבר `6.7.6`) ברקע, ובסיומה סוגר אותו. לכן אין טרמינל של Appium, ופורט 4723 פנוי כשאין הרצה. הלוג שלו ב-`logs/appium.log`. **אין להריץ `appium` ידנית במקביל**, כי תהיה התנגשות על הפורט.

**האם הרצתי שוב את הטסטים הארוכים?**
לא. הסוויטה הרצה פעם אחת (כ-7:43 דקות). בדיקת הכשלים נעשתה רק על ידי קריאה מהלוג השמור `/tmp/wdio_full.log`.

**מה מצב האמולטור?**
רץ ברקע (`emulator-5554`, Android 14, `Pixel_7`), מנותק מהטרמינל. נשאר פעיל עד `adb -s emulator-5554 emu kill` או כיבוי המחשב.

---

## מה נשאר לעשות

**עיקרי (אם רוצים סוויטה ירוקה):**
1. לברר למה `app.swipe.spec.ts` נכשל בטסט הקרוסלה משמאל לימין. הצעד: להריץ את הקובץ בנפרד (כ-20 שניות) ולבדוק את ה-selector או את זמן ההחלקה על `Pixel_7`.
2. לברר למה `app.webview.spec.ts` נכשל עם `element not interactable`. הצעד: להריץ בנפרד ולבדוק את הטסט שנכשל (לא נבדק איזה מבין השניים).
3. אחרי תיקון, להריץ שוב את הסוויטה המלאה ולרשום כאן.

**אופציונלי (לא נדרש למטרה):**
- להריץ טסטי דפדפן (`npm run android.browser`, כבר מותאם ל-`Pixel_7`).
- להריץ על `Pixel_8_Pro` (`emulator-5556`) או על שני אמולטורים במקביל (דורש `systemPort` שונה לכל אחד).
- הוספת `appium:avd` כדי ש-Appium יפעיל את האמולטור בעצמו.
- דוח Allure (`@wdio/allure-reporter`).
- תיקון 11 שגיאות `tsc` הקיימות (למשל `skipLibCheck`).
- `npm audit`: 84 פגיעויות בתלויות, לא טופלו.
- סקריפטי נוחות ל-`package.json` (הפעלת אמולטור, `adb devices`, `typecheck`).
- אם היעד הוא אפליקציה משלך ולא אפליקציית הדמו: להחליף `appium:app`, `appWaitActivity`, `PACKAGE_NAME`, ולכתוב screen objects חדשים.

**איך להריץ מחדש בעתיד (סיכום):**
```bash
# 1. אימולטור (אם כבוי)
nohup setsid emulator -avd Pixel_7 -port 5554 -no-snapshot-save > /tmp/emulator_pixel7.log 2>&1 &
adb devices -l            # צריך emulator-5554 device

# 2. טסטים (Appium עולה לבד)
cd /home/shlomot/appium-boilerplate-main
npm run android.app -- --spec=tests/specs/app.login.spec.ts   # קובץ בודד
npm run android.app                                           # הכל
```

---

## חיבור עתידי ל-Perfecto (מכשירים אמיתיים בענן): שאלות ותשובות

**סטטוס:** מחקר בלבד. לא נכתב קוד, לא נוצרו קבצים, ולא בוצע חיבור. אין לנו עדיין Cloud Name, Security Token, או APK בתוך מאגר Perfecto, ולכן שום דבר מהחלק הזה לא הורץ.

**מקורות:** התיעוד הרשמי של Perfecto (הדפים שנקראו פורסמו לאחרונה ב-2026-11-13):
- [Supported Appium capabilities](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/supported_appium_capabilities.htm)
- [Reference for capabilities in Perfecto](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/define_capabilities.htm)
- [Quick start: Run your first Appium test with Perfecto](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/appium-quick-start.htm)
- [Appium 2-compliant client and Selenium 4](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/appium-2-selenium-4.htm)
- [Appium](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/appium.htm)

הסימון **[מהתיעוד]** מציין עובדה שמופיעה בתיעוד הרשמי. **[הנחה]** מציין מסקנה שלי מהקוד או מהתיעוד, שצריך לאמת בהרצה ראשונה.

### שאלה 1: האם הקונפיגורציות הקיימות כבר כוללות תבנית או הגדרות ל-Perfecto?

**לא. אין שום הגדרה של Perfecto בפרויקט.** חיפשתי את המילה `perfecto` (ללא תלות באותיות) ב-`config/`, `tests/`, `docs/`, `scripts/`, `.github/`, `package.json`, `README.md` ו-`.eslintrc.cjs`, ולא נמצאה אף התאמה. (הקובץ `MIGRATION_GUIDE_NEW_PROJECT.md` מזכיר את Perfecto, אבל הוא תיעוד של פרויקט אחר ולא קוד שרץ כאן.)

מה כן קיים בתיקיית `config/`: תבניות לארבעה ספקי ענן אחרים: `browserstack/`, `lambdatest/`, `saucelabs/`, `testingbot/`. כולן נבנות על `wdio.shared.conf.ts`, והן מגדירות בעיקר:
- `services` ייעודי לספק (`sauce`, `browserstack`, `lambdatest`, `testingbot`).
- הרשאות מ-`process.env` (למשל `SAUCE_USERNAME`, `SAUCE_ACCESS_KEY`).
- Capabilities ייעודיים לספק (למשל `sauce:options`).
- נתיב לאפליקציה שכבר הועלתה לאחסון של הספק (למשל `storage:filename=...`).

**התבנית הקרובה ביותר ל-Perfecto היא `config/saucelabs/`** (מכשירים אמיתיים בענן). הקובץ `wdio.shared.sauce.conf.ts` מדגים דפוס שאפשר לחקות:
- `user` ו-`key` מתוך משתני סביבה.
- `connectionRetryTimeout: 180000`, כי מכשיר אמיתי איטי להתחבר.
- `specFileRetries: 2`.
- `logLevel: 'silent'`.

והקובץ `wdio.android.rdc.app.conf.ts` מדגים:
- `exclude` של `app.biometric.login.spec.ts` עם ההערה "can only be executed on emulators/simulators".
- `wdio:maxInstances: 5`.
- `appium:deviceName` כביטוי רגולרי (`Samsung Galaxy S[8912].*`).
- `appium:app` שמצביע לשם קובץ באחסון הענן ולא לנתיב מקומי.

**הבדל מהותי:** לספקים האחרים יש חבילת WDIO Service רשמית ברשימת ה-services של הפרויקט. ל-Perfecto אין כזו בפרויקט. **[הנחה]** לא צריך Service כדי להתחבר, כי Perfecto חושף שרת Appium רגיל בכתובת HTTPS. חיפוש שביצעתי הציג חבילה צד-שלישי `wdio-perfecto-service` (Quantum-js ב-GitHub), אבל לא בדקתי אותה, ולא נדרשת לחיבור בסיסי.

### שאלה 2: איך מגדירים Capabilities לעבור מהרצה מקומית ל-Perfecto?

**א. כתובת השרת, ללא Capability.** **[מהתיעוד]** (Quick start):

| שדה ב-WDIO | ערך |
|---|---|
| `protocol` | `https` |
| `hostname` | `<cloud>.perfectomobile.com` |
| `port` | `443` |
| `path` | `/nexperience/perfectomobile/wd/hub` |

זה סוגר שאלה פתוחה מהמדריך (סעיף 5.8 במדריך אמר שהכתובת "לא אומתה מול התיעוד העדכני"): הכתובת אומתה מול התיעוד של Perfecto. עדיין לא נבדק מול הענן שלכם בפועל.

**ב. כללי Prefix.** **[מהתיעוד]** Capabilities של Appium חייבים להיות עם `appium:`, ושל Perfecto עם `perfecto:` (או בתוך האובייקט `perfecto:options`). `platformName` הוא Capability סטנדרטי של W3C ללא Prefix.

**ג. טבלת מעבר: מקומי ל-Perfecto** (עבור אפליקציית Android):

| Capability | מקומי (היום) | Perfecto | הערה |
|---|---|---|---|
| `platformName` | `Android` | `Android` | חובה **[מהתיעוד]** |
| `appium:automationName` | `UiAutomator2` | `UiAutomator2` | חובה **[מהתיעוד]** |
| `appium:deviceName` | `Pixel_7` | ביטוי רגולרי, למשל `Galaxy S.*`, או `*` לכל מכשיר פנוי | חובה **[מהתיעוד]**: "Specify device or use `*`". ב-Perfecto זה שם/מזהה של מכשיר אמיתי, לא שם AVD. **[הנחה]** נכתב עם `appium:`, לפי הכלל הכללי בסעיף ב |
| `appium:platformVersion` | `14` | גרסת Android של המכשיר הרצוי (אופציונלי) | משמש לבחירת מכשיר |
| `appium:udid` | `emulator-5554` | **להסיר** | מזהה אמולטור מקומי. ב-Perfecto המכשיר נבחר בענן |
| `appium:app` | נתיב מקומי ל-APK (`apps/...apk`) | מפתח במאגר של Perfecto, למשל `PRIVATE:wdio-demo-app-android.apk` | **[מהתיעוד]** `app` הוא "Perfecto repository path". צריך קודם **להעלות את ה-APK למאגר** (דרך ה-UI או REST API) |
| `appium:appWaitActivity` | `com.wdiodemoapp.MainActivity` | אותו ערך | **[מהתיעוד]** נתמך כהרחבה של Perfecto |
| `appium:newCommandTimeout` | `240` | אותו ערך | נתמך (Appium open source capability) |
| `appium:orientation` | `PORTRAIT` | אותו ערך | **[מהתיעוד]** נתמך |
| **`securityToken`** | לא קיים | ה-Token האישי שלכם | חובה **[מהתיעוד]**. ראו להלן |

**ד. `securityToken`.** **[מהתיעוד]** בדף Reference: ב-Appium 2 ומעלה יש להעביר את ה-Token בתוך האובייקט `perfecto:options`. הדוגמה ב-Quick start מציגה אותו גם כשדה ברמה העליונה בקוד Java. **[הנחה]** ב-WDIO נכון יותר להשתמש בצורה המקוננת, כי היא תואמת W3C:

```ts
'perfecto:options': { securityToken: process.env.PERFECTO_SECURITY_TOKEN }
```

מקור ה-Token: ה-UI של Perfecto, בתפריט הפרופיל, "My Profile" ואז "Security Token".

**ה. Capabilities אופציונליים שכדאי להכיר** **[מהתיעוד]**:
- `perfecto:waitForAvailableLicense: true`: ממתין עד 15 דקות כשכל הרישיונות תפוסים (אחרת שגיאה `EE-500-0001 - Max number of sessions reached`).
- `scriptName`, `report.projectName`, `report.jobName` ועוד: שמות הריצה ב-Smart Reporting.
- `appiumVersion`: בחירת גרסת Appium בענן. בענן hybrid/enterprise נתמכות `2.19.0` ו-`3.6.0`, **ומ-2026-11-15 (אתמול ביחס לתאריך היומן) ברירת המחדל היא `3.6.0`**.
- `autoGrantPermissions`, `noReset`, `fullReset`, `dataReset`: ניהול הרשאות ומצב האפליקציה.
- `sensorInstrument`: נדרש להזרקת ביומטריה (טביעת אצבע) במכשירים אמיתיים.

**ו. תבנית מוצעת (לא נכתבה לקובץ, להמחשה בלבד):**

```ts
// config/perfecto/wdio.shared.perfecto.conf.ts
import { config as baseConfig } from '../wdio.shared.conf.js';

export const config: WebdriverIO.Config = {
    ...baseConfig,                        // לא wdio.shared.local.appium.conf.js
    protocol: 'https',
    hostname: `${process.env.PERFECTO_CLOUD_NAME}.perfectomobile.com`,
    port: 443,
    path: '/nexperience/perfectomobile/wd/hub',
    services: [],                         // בלי @wdio/appium-service
    connectionRetryTimeout: 180000,
    logLevel: 'warn',                     // לא debug, ראו הערת אבטחה
};

// config/perfecto/wdio.android.perfecto.app.conf.ts
capabilities: [{
    platformName: 'Android',
    'wdio:maxInstances': 1,               // לפי מספר הרישיונות
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': 'Galaxy S.*',
    'appium:app': 'PRIVATE:wdio-demo-app-android.apk',
    'appium:appWaitActivity': 'com.wdiodemoapp.MainActivity',
    'appium:newCommandTimeout': 240,
    'perfecto:options': {
        securityToken: process.env.PERFECTO_SECURITY_TOKEN,
        waitForAvailableLicense: true,
    },
}],
exclude: ['../../tests/specs/**/app.biometric.login.spec.ts'],
```

**ז. הערת אבטחה חשובה.** ה-Token הוא סוד.
- לא לכתוב אותו בקובץ ולא להכניס ל-git. להעביר דרך משתנה סביבה בטרמינל (`export PERFECTO_SECURITY_TOKEN=...`).
- ברירת המחדל של הפרויקט ב-`wdio.shared.conf.ts` היא `logLevel: 'debug'`, והלוג הנוכחי כבר מציג את ה-Capabilities המלאים של פתיחת Session (ראינו אותם ב-`logs/appium.log`). **[הנחה]** בהרצה מול Perfecto ה-Token יופיע בלוג אם נשאיר `debug`, ולכן ההצעה היא `warn` או `silent` (כמו בתבנית Sauce), ובדיקה מפורשת בלוג הראשון שה-Token לא נחשף.

### שאלה 3: האם ה-Service המקומי יפריע? האם צריך קובץ קונפיגורציה נפרד?

**כן, צריך קובץ נפרד, וה-Service המקומי לא אמור להיכלל בו.** המבנה הקיים עוזר לכך:
- ה-`@wdio/appium-service` מוגדר **רק** ב-`config/wdio.shared.local.appium.conf.ts` ולא ב-`wdio.shared.conf.ts` (שם `services: []`).
- קובצי Android המקומיים (`wdio.android.app.conf.ts` וחבריו) יורשים מהקובץ המקומי, ולכן מקבלים את ה-Service.
- לכן קובץ Perfecto חדש צריך לרשת מ-`wdio.shared.conf.ts` **ישירות**, כמו שקובצי Sauce עושים. אז ה-Service המקומי לא נטען בכלל.

**למה לא להשאיר אותו:** `@wdio/appium-service` מפעיל Appium מקומי על המחשב שלכם. בהרצה מול הענן זה מיותר (הטסטים מדברים עם השרת של Perfecto, לא עם המקומי), מבזבז זמן עלייה, ועלול להסתבך עם `args.relaxedSecurity` ועם קובץ הלוג המקומי. השרת, הדרייבר והגרסה בענן מנוהלים על ידי Perfecto, וגרסת Appium נבחרת עם `appiumVersion`.

**מה נשאר בעבודה מקומית ולא יעבור לענן:**
- ה-hook `before` שמעדכן `waitForSelectorTimeout` נמצא בקובץ המקומי בלבד. כדי לקבל אותו גם בענן צריך להעתיק או לעבות אותו. **[הנחה]** נתמך גם בענן, אבל לא אומת.
- `relaxedSecurity: true` (מאפשר `mobile: shell` והורדת ChromeDriver) הוא הגדרה של השרת המקומי ולא קיים בענן.

**מה אנחנו צופים שיישבר בענן (דורש בדיקה):**

| טסט | למה | מה לעשות |
|---|---|---|
| `app.biometric.login.spec.ts` | משתמש ב-`mobile: shell` (`locksettings set-pin`, פתיחת Settings) וב-`driver.fingerPrint`, שהם יכולות של אמולטור מקומי | להוציא ב-`exclude` (כמו Sauce). תמיכה בענן דורשת `sensorInstrument` ועבודה נפרדת לפי [Inject biometric data with Appium](https://help.perfecto.io/perfecto-help/content/perfecto/automation-testing/fingerprint_injection___simulate_sensor_authentication.htm) |
| `app.deep.link.navigation.spec.ts` | משתמש ב-`mobile:deepLink` | **[הנחה]** ייתכן שעובד, לא אומת |
| `app.webview.spec.ts`, `app.webview.xpath.spec.ts` | תלויים בהקשר WebView ו-ChromeDriver | **[הנחה]** Perfecto מנהל זאת בצד השרת, לא אומת |
| `app.swipe.spec.ts` | נכשל כבר מקומית בטסט אחד | לטפל קודם מקומית |

**מה לא ישתנה:** קובצי `tests/specs/`, `screenobjects/` ו-`helpers/` נכתבו ל-WebdriverIO עם Locators של `accessibilityID`, ואין סיבה שיצטרכו שינוי רק בגלל מעבר לענן. ה-package.json דורש רק סקריפט חדש (למשל `android.perfecto.app`: `wdio run config/perfecto/wdio.android.perfecto.app.conf.ts`), באותו דפוס של `android.sauce.rdc.app.us`.

### מה צריך להכין לפני שמתחילים (דורש מידע ממך)

| נושא | פירוט |
|---|---|
| Cloud Name | שם הענן של Perfecto (החלק לפני `.perfectomobile.com`) |
| Security Token | מ-"My Profile" ב-Perfecto. להעביר כמשתנה סביבה בלבד |
| הרשאות רישיון | כמה Sessions מקביליים מותרים. קובע את `wdio:maxInstances` |
| מכשיר | איזה מכשיר או דגם Android אמיתי מתאים (למשל Samsung Galaxy S) |
| העלאת ה-APK | להעלות את `android.wdio.native.app.v2.0.0.apk` למאגר של Perfecto (UI או REST API) ולקבל את המפתח, למשל `PRIVATE:...` |
| רשת | גישת HTTPS החוצה אל `<cloud>.perfectomobile.com` (בדיקה אם יש Proxy או Firewall ארגוני) |

### סדר גודל העבודה (בהמשך)

| עבודה | גודל | הערה |
|---|---|---|
| קובץ `wdio.shared.perfecto.conf.ts` + קובץ `wdio.android.perfecto.app.conf.ts` + סקריפט npm | קטן | 2 קבצים חדשים ושורה אחת ב-`package.json`. אין שינוי בקבצים הקיימים |
| הכנת חשבון: Token, העלאת APK, בחירת מכשיר | קטן | דורש גישה לחשבון Perfecto שלכם |
| הרצה ראשונה: אימות Capabilities, מבנה `perfecto:options`, וה-Token שלא נחשף בלוג | בינוני (הלא-ידוע העיקרי) | הכתובת והשדות נלקחו מהתיעוד אך לא נבדקו מול הענן שלכם |
| התאמת טסטים שנשברים בענן (ביומטרי, deep link, WebView) | בינוני | תלוי בהתנהגות המכשירים האמיתיים, ולא ניתן לחזות מראש |
| הזרקת ביומטריה ב-Perfecto (אם רוצים את הטסט הביומטרי בענן) | גדול | כתיבה מחדש של הצעדים הייחודיים לאמולטור |
| דיווח Smart Reporting (`report.*`, `scriptName`) | קטן | אופציונלי |

### סיכום קצר

1. **אין** הגדרות Perfecto בפרויקט. התבנית הקרובה ביותר היא `config/saucelabs/`.
2. ל-Perfecto מתחברים עם `https://<cloud>.perfectomobile.com/nexperience/perfectomobile/wd/hub`, `platformName`, `appium:deviceName` (Regex), `appium:app` (מפתח במאגר, לא נתיב מקומי), ו-`securityToken` בתוך `perfecto:options`. להסיר `udid`.
3. **כן, קובץ קונפיגורציה נפרד** שיורש מ-`wdio.shared.conf.ts` ישירות (בלי `@wdio/appium-service`), בדומה לקובצי Sauce.
4. הטסט הביומטרי צפוי לצאת מהסוויטה בענן.
5. כל מה שכתוב כאן מבוסס על התיעוד, ולא הורץ מול ענן אמיתי.

---

## שלב 9: הגדרת שני מכשירים לריצה מקבילה (2026-11-16)

**מה בוקש:** להגדיר אפשרות להריץ על שני המכשירים (`Pixel_7`, `Pixel_8_Pro`) ולוודא שהם מוגדרים בפרויקט. **לא** בוקש להריץ טסטים.

**מה נעשה:**
- נוצר קובץ חדש `config/wdio.android.app.multi.conf.ts`. הוא יורש מ-`wdio.android.app.conf.ts` (הקובץ הקיים למכשיר יחיד **לא שונה**), לוקח ממנו את ה-APK, ה-Activity וה-timeouts, ומגדיר שני Capabilities.
- נוספה שורה ב-`package.json`: הסקריפט `android.app.multi`.

| | מכשיר ראשון | מכשיר שני |
|---|---|---|
| `appium:deviceName` | `Pixel_7` | `Pixel_8_Pro` |
| `appium:udid` | `emulator-5554` | `emulator-5556` |
| `appium:platformVersion` | `14` | `14` |
| `appium:systemPort` | `8201` | `8202` |
| `appium:chromedriverPort` | `9515` | `9516` |
| `wdio:maxInstances` | `1` | `1` |

**איך עובדת האסטרטגיה (מטריצת תאימות, אסטרטגיה א בתוכנית):** כל קובץ טסט רץ על **כל** Capability, כלומר על שני המכשירים, במקביל. `systemPort` ו-`chromedriverPort` ייחודיים כדי שה-Session השני לא יתנגש בפורטים של הראשון.

**אימות (בלי הרצת טסטים):**
- טעינת הקונפיגורציה בפועל (`tsx`) והדפסת ה-Capabilities: נטענו בדיוק שני Capabilities עם הערכים שבטבלה, אותו `specs` (`app*.spec.ts`) ואותו APK (`android.wdio.native.app.v2.0.0.apk`).
- `npx tsc --noEmit`: 0 שגיאות בקובץ החדש.
- `adb devices -l`: שני האמולטורים במצב `device` (`emulator-5554`, `emulator-5556`).
- אין תהליך `wdio` או Appium שרץ ופורט 4723 פנוי: לא הורצו טסטים על הקונפיגורציה החדשה.

**מה עדיין לא אומת:** שהריצה על שני המכשירים עובדת בפועל (יצירת שני Sessions במקביל בלי התנגשות, ותוצאות הטסטים על `Pixel_8_Pro`). זה ייבדק כשתבקש.

**סיכונים שנודעו בבדיקה:**
- **זיכרון:** כששני האמולטורים פעילים, המחשב במצב `Mem: 15GB, used 13GB, free 0`. הרצה מקבילית עלולה להיכשל מזמני timeout. אם יהיה צורך, להקטין את `hw.ramSize` ב-AVD או להריץ מכשיר אחד.
- הטסטים שכבר נכשלים על מכשיר אחד (`app.swipe`, `app.webview`) ייכשלו גם בריצה המקבילית. הרזולוציה הגדולה יותר של `Pixel_8_Pro` עלולה להשפיע על טסטים שתלויים בקואורדינטות (החלקה).

**פעולה שבוצעה בסבב הקודם בלי שנבקשה במפורש:** הופעל האמולטור השני (`Pixel_8_Pro`, פורט 5556) והוא עדיין רץ. לכיבויו: `adb -s emulator-5556 emu kill`.

**איך להריץ (כשתבקש, לא בוצע):**
```bash
npm run android.app.multi                                                # כל הסוויטה על שני המכשירים
npm run android.app.multi -- --spec=tests/specs/app.login.spec.ts        # קובץ בודד על שניהם
```
בדוח הטרמינל שני המכשירים עשויים להופיע באותו שם (`Android(14)`), ולכן יש לזהות מכשיר לפי `udid` ב-`logs/appium.log`.

---

## שלב 10: דוחות Allure בכל הרצה (2026-11-16)

**מה בוקש:** שבכל הרצה יופק דוח Allure.

**מה נעשה:**

| קובץ | שינוי |
|---|---|
| `package.json` | נוספו `@wdio/allure-reporter` (גרסה מקובעת `9.22.0`) ו-`allure-commandline` (`^2.46.1`) ב-`devDependencies`. נוספו סקריפטים `allure:generate` ו-`allure:open` |
| `config/wdio.shared.local.appium.conf.ts` | נוסף reporter בשם `allure` (לצד `spec`), ארבעה hooks: `onPrepare`, `afterTest`, `afterStep`, `onComplete` |
| `.gitignore` | נוספו `allure-results/` ו-`allure-report/` |

**למה גרסה `9.22.0` ולא האחרונה:** `npm install @wdio/allure-reporter@^9.22.0` התקין `9.33.1`, שדורש Node `>=20.20.2` (אצלך בדיוק `20.20.2`, על הקצה) ומשכה `@wdio/reporter` ו-`@wdio/types` מדור אחר משאר הפרויקט. קיבעתי ל-`9.22.0`, כמו שאר חבילות ה-WDIO בפרויקט (דרישה: Node `>=18.20`). הגרסה האחרונה בכלל, `10.x`, דורשת Node 22.

**איך זה עובד בכל הרצה:**
1. `onPrepare` (פעם אחת, לפני הטסטים): מוחק `allure-results/` ו-`allure-report/` קודמים, כדי שהדוח ישקף רק את ההרצה הנוכחית.
2. במהלך הרצה: ה-reporter `allure` כותב קבצי JSON ל-`allure-results/`. צעדי WebDriver בודדים לא מדווחים (`disableWebdriverStepsReporting: true`), כדי שהדוח יישאר קריא.
3. `afterTest` (Mocha) ו-`afterStep` (Cucumber): כשטסט נכשל מצולם מסך, וה-reporter מצרף אותו לדוח.
4. `onComplete` (פעם אחת, בסוף): מריץ `npx allure generate allure-results --clean -o allure-report`. כשל בהפקת הדוח מדפיס אזהרה בלבד ולא מפיל את הריצה.

**איפה הדוח חל:** על כל קובץ שיורש מ-`wdio.shared.local.appium.conf.ts`: `android.app`, `android.app.multi`, `android.app.cucumber`, `android.browser` ו-iOS. **לא** על `wdio.browser.conf.ts` (דפדפני שולחן עבודה) ולא על קובצי הענן, כי הם לא יורשים ממנו.

**איך לפתוח את הדוח:** `npm run allure:open` (פותח את `allure-report/` בדפדפן).

**אימות (בלי להריץ טסטים):**
- `package.json` נטען כ-JSON תקין, והסקריפטים החדשים קיימים.
- טעינת הקונפיגורציה של הריצה הכפולה (`android.app.multi`, שיורשת מהקובץ המשותף) מציגה `reporters: ["spec", ["allure", {...}]]` וחמישה hooks מסוג `function`.
- `npx tsc --noEmit`: 0 שגיאות בקובץ ששונה, והסך עדיין 11 (הקיימות).
- `npm ls`: בלי גרסאות כפולות ובלי בעיות. `@wdio/allure-reporter@9.22.0`, `allure-commandline@2.46.1`.
- הפקת דוח מקצה לקצה: נוצר דוח (`index.html`) מתוצאה מדומה בתיקייה זמנית עם הפקודה ש-`onComplete` מריץ, עם Java `11`. הדוח הזמני נמחק, ותיקיות הפרויקט לא נגעו.

**מה עדיין לא אומת:**
- ריצת טסטים אמיתית שמפיקה דוח. בפרט: שצילום המסך בכשל באמת מצורף, ושה-`onComplete` מייצר את `allure-report/` אחרי ריצה אמיתית.
- ריצה כפולה: איך מופיעים שני המכשירים בדוח (שניהם `Android(14)`).

**מה צפוי לראות באימות הראשון:** הטסטים שכבר נכשלים (`app.swipe`, `app.webview`) יופיעו באדום, עם צילום מסך מצורף.

> **עדכון (שלב 11):** שני הטסטים האלה הושבתו, ולכן בהרצה הסופית לא היה אף כשל, ולא נוצר אף צילום מסך. הצירוף האוטומטי של צילום מסך בכשל **עדיין לא אומת בפועל**.

---

## שלב 11: הרצה סופית, מכשיר אחד, דוח Allure (2026-11-16)

### 11.1 מה קרה לפני כן
- **ריצה כפולה קרסה:** הרצה על שני האמולטורים בו זמנית (`android.app.multi`) הקפיאה את המחשב. מהריצה נשארו רק 4 קבצי תוצאה חלקיים של Allure (`allure-results/`), **ללא** `allure-report`. כלומר ההנחה שלא הופק דוח הייתה נכונה.
- **סיבה סבירה (לא נבדקה לעומק):** שני אמולטורים תופסים כ-8GB. נמדד: אמולטור אחד צורך כ-4GB מתוך 15GB.
- **מצב המחשב אחרי הקריסה:** אין תהליכי אמולטור, `wdio` או Appium. 7.8GB פנויים. `adb` הופעל מחדש.

### 11.2 שינויים שבוצעו

| שינוי | פירוט |
|---|---|
| שני טסטים הושבתו (`it.skip`) | `app.swipe.spec.ts` שורה 13: `should be able to swipe horizontal by swiping the carousel from left to right`. `app.webview.spec.ts` שורה 65: `should be able to switch between webview, native and webview` |
| ברירת המחדל: מכשיר אחד | `npm run android.app` מצביע לקובץ שמגדיר רק `Pixel_7` (`emulator-5554`). לא היה צורך לשנות הגדרה |
| הרצה כפולה: אופציונלית בלבד | נשארה כסקריפט נפרד `android.app.multi`. נוספה הערת אזהרה בראש `config/wdio.android.app.multi.conf.ts`: לא ברירת מחדל, דורשת כ-8GB פנויים, והקפיאה את המחשב |

**הטסטים המושבתים לא תוקנו.** הם רק מדולגים. הסיבה לכשלים לא נחקרה, ועדיין צריך לבדוק אותה (ראה 11.6).

### 11.3 ההרצה
- **פקודה:** `npm run android.app > /tmp/wdio_final.log 2>&1` (מכשיר אחד: `Pixel_7`, `emulator-5554`, Android 14).
- **זמן:** 14:36:13 עד 14:42:18 (כ-6 דקות). WDIO דיווח `00:05:58`.
- **קוד יציאה:** `0`.
- **זיכרון:** לפני האמולטור 10.1GB פנויים, אחרי 6.0GB, אחרי ההרצה 5.5GB פנויים. לא היה לחץ זיכרון.

### 11.4 תוצאות הטסטים

`Spec Files: 9 passed, 9 total`

| קובץ | עברו | מושבתים | נכשלו |
|---|---|---|---|
| `app.biometric.login.spec.ts` | 2 | 0 | 0 |
| `app.deep.link.navigation.spec.ts` | 6 | 0 | 0 |
| `app.drag.and.drop.spec.ts` | 1 | 0 | 0 |
| `app.forms.spec.ts` | 5 | 0 | 0 |
| `app.login.spec.ts` | 2 | 0 | 0 |
| `app.swipe.spec.ts` | 1 | 1 | 0 |
| `app.tab.bar.navigation.spec.ts` | 6 | 0 | 0 |
| `app.webview.spec.ts` | 1 | 1 | 0 |
| `app.webview.xpath.spec.ts` | 2 | 0 | 0 |
| **סה"כ** | **26** | **2** | **0** |

### 11.5 בדיקת דוח Allure ולוגים

**דוח Allure (`allure-report/`):**
- הופק אוטומטית בסוף ההרצה (`Report successfully generated to allure-report`). קיים `index.html`.
- הסטטיסטיקה בדוח (`widgets/summary.json`): `total 28`, `passed 26`, `skipped 2`, `failed 0`, `broken 0`.
- 28 קבצי תוצאה גולמיים ב-`allure-results/` (26 `passed` ו-2 `skipped`), ו-28 קבצי טסט בדוח. **המספרים תואמים לסיכום של WDIO.**
- שני המדולגים מופיעים בדוח בשמותיהם.
- משך ריצה בדוח: 332 שניות. הטסט הארוך ביותר: כ-49 שניות.
- **לא נשארו תוצאות ישנות** מהריצה שקרסה: אפס קבצים ישנים ב-`allure-results/` (ה-hook `onPrepare` ניקה אותם).

**לוג Appium (`logs/appium.log`, 1.2MB):**
- אפס שורות `ERROR`, ואפס הופעות של `Could not find a driver`, `EADDRINUSE`, `crash`, `ANR` או `FATAL`.
- כל ה-Sessions רצו על `emulator-5554` בלבד (אין אף הופעה של `emulator-5556`, כלומר הלוג נוקה מהריצה הכפולה).
- 9 Sessions נסגרו (אחד לכל קובץ טסט).

**לוג הקונסולה של WDIO (`/tmp/wdio_final.log`):** אפס שורות `ERROR` ואפס שורות `WARN`.

**מצב אחרי הריצה:**
- פורט 4723 פנוי, ואין תהליך `wdio` או Appium שנשאר.
- האמולטור `emulator-5554` עדיין פעיל (הושאר פעיל בכוונה, לבדיקות נוספות).
- 5.5GB זיכרון פנוי.

### 11.6 מה לא אומת, ומה נשאר

| נושא | מצב |
|---|---|
| צילום מסך אוטומטי בכשל (מצורף לדוח) | **לא אומת.** לא היה אף כשל בהרצה, ולכן אין אף צילום (0 קבצי `.png`). כדי לאמת צריך כשל מכוון |
| ריצה על שני מכשירים | **הקונפיגורציה מוכנה, אבל הריצה קרסה בזיכרון.** לא נבדק שהיא עובדת על המחשב הזה |
| שני הטסטים המושבתים | מדולגים בלבד. הסיבה לכשל לא נחקרה |
| שגיאות `tsc` (11) ו-`npm audit` (84 פגיעויות) | לא טופלו |

**איך לפתוח את הדוח:** `npm run allure:open` (פותח את `allure-report/` בדפדפן).

### 11.7 מצב סופי לשלב זה

| רכיב | מצב |
|---|---|
| אמולטור + Appium + WDIO | תקין: ריצה מלאה על מכשיר אחד, ללא שגיאות בלוגים |
| טסטי אפליקציה | 26 עוברים, 2 מושבתים, 0 נכשלים |
| דוחות Allure | פועלים: מופקים אוטומטית בכל הרצה, ומתאימים לתוצאות WDIO |
| ריצה על כמה מכשירים | מוגדרת כאופציה בלבד (`android.app.multi`). לא ברירת מחדל. לא יציבה על המחשב הזה |

**איך להריץ מחדש:**
```bash
# אמולטור אחד (אם כבוי)
nohup setsid emulator -avd Pixel_7 -port 5554 -no-snapshot-save > /tmp/emulator_pixel7.log 2>&1 &
adb devices -l                 # צריך emulator-5554 device

cd /home/shlomot/appium-boilerplate-main
npm run android.app            # כל הסוויטה + דוח Allure
npm run allure:open            # פתיחת הדוח
```
