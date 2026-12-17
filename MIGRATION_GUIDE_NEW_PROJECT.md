# מדריך חיבור פרויקט Appium חדש לסביבה הקיימת

**תאריך:** 2026-11-16
**מקור:** הפרויקט `Perfecto Mobile` (`/home/shlomot/Perfecto Mobile`), commit אחרון `5b4a51b` בענף `main`.
**מטרת המסמך:** לשמש כרפרנס יחיד כשנפתח פרויקט Appium מוכן אחר. המסמך מתאר מה מוגדר אצלך (שרת Appium, אמולטורים, כלים), מה הפרויקט הזה עושה, ומה צריך להוסיף או לשנות בפרויקט החדש כדי שירוץ על השרת והמכשירים הקיימים.

> מסומן **[נבדק]** מה שנבדק בפועל בהרצה, ו-**[לא נבדק]** מה שהוגדר או תוכנן ולא הורץ.
> מצב בזמן כתיבת המסמך: Appium והאמולטורים **כבויים** (`adb devices` ריק, אין תהליך appium). צריך להפעיל אותם (סעיף 3).

---

## 1. תקציר מנהלים

- יש מחשב Linux עם Android SDK, שני AVD (`Pixel_7`, `Pixel_8_Pro`) ושרת Appium 3.5.2 עם דרייבר `uiautomator2`.
- הפרויקט הקיים הוא TypeScript + WebdriverIO 9 + Mocha + Chai + Allure, שמתחבר ל-Appium ב-`http://localhost:4723/`.
- הפרויקט עבר שדרוג מדורג (שלבים 1 עד 6 מתוך 22): ניקוי, `tsconfig`, WDIO 9, ו-`ConfigManager` עם `.env`.
- כדי להריץ פרויקט חדש על התשתית: להתקין את אותן גרסאות, להפעיל Appium ואמולטורים, ולהתאים **Capabilities** (בעיקר `udid`, `deviceName`, `platformVersion`, `appPackage`/`app`) ואת כתובת השרת.

---

## 2. מה מוגדר אצלך (תשתית)

### 2.1 מערכת וכלים

| רכיב | ערך | הערה |
|---|---|---|
| מערכת הפעלה | Linux (Ubuntu 22.04) | |
| Node.js | `v20.20.2` | נדרש `>=20.20.2` ל-WDIO 9.33.1 [נבדק] |
| Java | OpenJDK `11.0.33` | `JAVA_HOME` **לא מוגדר** בסביבה, ו-Appium עובד בכל זאת [נבדק] |
| Appium | `3.5.2`, מותקן גלובלית: `/home/shlomot/.npm-global/bin/appium` | |
| Appium driver | `uiautomator2@8.1.0` (מותקן דרך npm) | אין Plugins מותקנים [נבדק] |
| `ANDROID_HOME` | `$HOME/Android/Sdk` | מוגדר ב-`~/.bashrc` |
| PATH | `platform-tools`, `emulator`, `cmdline-tools/latest/bin` | מוגדר ב-`~/.bashrc` |
| Build-tools | `36.1.0`, `37.0.0` | |
| Platforms | `android-36.1` | |

> אם הפרויקט החדש רץ מטרמינל שלא טען את `~/.bashrc` (למשל IDE), `ANDROID_HOME` ו-`adb` לא יימצאו ו-Appium ייכשל ביצירת Session.

### 2.2 אמולטורים (AVD)

| שם AVD | UDID (כשעולה ראשון/שני) | פורט אמולטור | Android | System image | רזולוציה |
|---|---|---|---|---|---|
| `Pixel_7` | `emulator-5554` | 5554 | 14 (API 34) | `google_apis_playstore/x86_64` | 1080x2400, 420dpi |
| `Pixel_8_Pro` | `emulator-5556` | 5556 | 14 (API 34) | `google_apis_playstore/x86_64` | 1344x2992, 480dpi |

- ה-UDID נקבע לפי **הפורט** שבו האמולטור עולה, ולכן חייבים להפעיל עם `-port` מפורש כדי שהמיפוי ישאר קבוע.
- שני ה-AVD כוללים Play Store.
- בבדיקה שנעשתה בשלב 1 ה-UDID-ים היו בדיוק `emulator-5554` ו-`emulator-5556`.

### 2.3 שרת Appium

- כתובת: `http://localhost:4723/` (פרוטוקול `http`, host `localhost`, port `4723`, path `/`).
- בפרויקט הקיים **אין** `base-path` מותאם: משתמשים ב-`/`. [נבדק]
- Appium 3 משתמש ב-W3C בלבד, ולכן כל Capability שאינו סטנדרטי חייב Prefix `appium:`.
- בקוד הקיים נעשה שימוש ב-`connectionRetryTimeout: 120000` ו-`connectionRetryCount: 3` ב-`local.config.ts`.

---

## 3. הפעלת התשתית (בכל פעם שהמחשב או הטרמינל נסגרו)

הפעלה מהטרמינל. כל אחד בטרמינל **נפרד** ופתוח:

```bash
# אמולטור 1 (Pixel_7 -> emulator-5554)
emulator -avd Pixel_7 -port 5554

# אמולטור 2 (Pixel_8_Pro -> emulator-5556)
emulator -avd Pixel_8_Pro -port 5556

# שרת Appium
appium --port 4723
```

בדיקות תקינות:

```bash
adb devices -l                 # חייבים להופיע emulator-5554 ו-emulator-5556 במצב device
curl -s localhost:4723/status  # אמור להחזיר JSON עם ready: true
appium driver list --installed # אמור להציג uiautomator2
```

**חשוב:** בפועל קרה כמה פעמים שסגירת הטרמינל (או `Ctrl+C` בו) הורידה את Appium או את האמולטורים, ואז הבדיקות נכשלו עם `ECONNREFUSED` או `no devices`. זו בעיית סביבה ולא קוד. ADB daemon יעלה לבד עם `adb devices`.

---

## 4. מה בפרויקט הקיים (ארכיטקטורה ויכולות)

### 4.1 סטאק וגרסאות [נבדק]

| חבילה | גרסה |
|---|---|
| `webdriverio` | `^9.33.1` (מותקן 9.33.1, כולל `@wdio/*` מאותו דור) |
| `mocha` | `^10.4.0` (מותקן 10.8.2) |
| `chai` | `^4.4.1` (מותקן 4.5.0) |
| `allure-mocha` | `^3.10.2` |
| `allure-commandline` | `^2.43.0` |
| `typescript` | `^5.4.5` (מותקן 5.8.3) |
| `ts-node` | `^10.9.2` |
| `@types/node` / `mocha` / `chai` | `^20.12.7` / `^10.0.6` / `^4.3.14` |

- `webdriverio` היא התלות היחידה ב-`dependencies`. אין `dotenv`: טעינת `.env` נעשית ב-`process.loadEnvFile()` של Node.
- הערה: `webdriverio` 10 דורש Node 22, ולכן נשארנו ב-9.

### 4.2 תצורת TypeScript ו-Mocha (חשוב להעתיק)

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "sourceMap": true,
    "declaration": false,
    "types": ["node", "mocha", "chai"]
  },
  "include": ["src/**/*", "tests/**/*", "config/**/*", "utils/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

`.mocharc.json`:

```json
{
  "require": ["ts-node/register"],
  "extension": ["ts"],
  "timeout": 300000
}
```

למה `NodeNext` ולא `commonjs`/`bundler`/`Node16`:
- `webdriverio` הוא ESM בלבד, והפרויקט CommonJS (אין `"type": "module"`). זה עובד רק כי Node 20.19+ מאפשר `require()` של ESM.
- `commonjs` + `moduleResolution: bundler` נכשל ב-`TS5095`. `Node16` נכשל ב-`TS1479`. `NodeNext` עבר על TypeScript 5.8.3. [נבדק]
- ה-import של `allure-mocha/runtime` נפתר רק בזכות `NodeNext`.

אם הפרויקט החדש הוא ESM (`"type": "module"`) או משתמש ב-WDIO Test Runner (`wdio.conf.ts`), התצורה הזו לא בהכרח מתאימה, ויש להתאים.

### 4.3 מבנה הפרויקט

```
config/
  local.config.ts          # Appium מקומי + Capabilities ל-Android ול-iOS
  multi-device.config.ts   # רשימת מכשירים (udid, deviceName, appPackage, appActivity)
  perfecto.config.ts       # Perfecto (cloudName, token מה-env, capabilities)
src/
  core/ConfigManager.ts    # טעינת ENV, ולידציה, החזרת קונפיגורציה סופית
  types/Config.types.ts
utils/driver-helper.ts     # DriverHelper: createDriver / quitDriver / findElementWithRetry / takeScreenshot
tests/                     # simple, apidemos, calculator, google-search, settings-navigation(+parallel),
                           # multi-device, sequential-device, local.example, example (Perfecto)
tests/unit/config-manager.test.ts  # 10 בדיקות יחידה ללא מכשיר
apps/                      # ApiDemos-debug.apk (4.8MB), GoogleCalculator.apk (56KB), Calculator.apk (0 בייט, ריק)
screenshots/, allure-results/
.env, .env.example, .mocharc.json
```

### 4.4 הפיצ'רים שנוספו (מה "מגניב" כאן)

1. **ConfigManager** (`src/core/ConfigManager.ts`) [נבדק, 10 בדיקות יחידה]:
   - טעינת `.env` דרך `process.loadEnvFile()` בלי חבילות חיצוניות. משתנה שהוגדר ב-shell גובר על `.env`.
   - ולידציה מרוכזת: כל הבעיות מדווחות יחד בשגיאת `ConfigError` אחת.
   - Perfecto: חסר Cloud Name או Token (או ערך שמתחיל ב-`your-` / `YOUR_`) נותן שגיאה ברורה **לפני** ניסיון חיבור.
   - `ConfigManager.redact(config)` מסתיר את ה-Token ללוגים.
   - מחזיר `{ env, platform, device, app, testType, executionMode, logLevel, server, perfecto }`. `server` הוא `{ protocol, hostname, port, path }`.
2. **משתני סביבה** (`.env.example`):

   | משתנה | ערכים | ברירת מחדל |
   |---|---|---|
   | `ENV` | `local` / `perfecto` | `local` |
   | `PLATFORM` | `android` / `ios` | `android` |
   | `DEVICE` | מזהה מכשיר | ריק |
   | `APP` | אפליקציה להרצה | ריק |
   | `TEST_TYPE` | `smoke` / `regression` | `smoke` |
   | `EXECUTION_MODE` | `sequential` / `parallel` | `sequential` |
   | `LOG_LEVEL` | `debug` / `info` / `warn` / `error` | `info` |
   | `APPIUM_HOST` / `APPIUM_PORT` | | `localhost` / `4723` |
   | `PERFECTO_CLOUD_NAME` / `PERFECTO_SECURITY_TOKEN` | חובה כש-`ENV=perfecto` | ריק |

   > שים לב: ה-`.env` האמיתי עדיין מכיל את הפורמט הישן (`PERFECTO_CLOUD_NAME=your-cloud-name` וטוקן). הוא לא נקרא ולא שונה. `ENV=perfecto` ייכשל בכוונה עד שיוזנו ערכים אמיתיים.
3. **DriverHelper** (`utils/driver-helper.ts`): `createDriver(platform, customCaps)` ממזג Capabilities ברירת מחדל עם override, `quitDriver`, `findElementWithRetry` (3 ניסיונות, `waitForDisplayed` 5s), `takeScreenshot` (שומר ל-`./screenshots/<name>_<timestamp>.png`).
4. **Allure** [נבדק]: `allure-mocha` עם `allure.step()` ו-`allure.attachment()` (צילומי מסך מצורפים). נוצרו תוצאות passed עם 5 עד 6 צעדים.
5. **הרצה על כמה מכשירים** [נבדק לפני שדרוג WDIO 9]: סדרתי (`sequential-device`), מקבילי (`multi-device` עם `Promise.all`), וניווט ב-Settings על שני מכשירים במקביל (`settings-navigation-parallel`) עם צילום מסך לכל מכשיר.
6. **טסט Google app** (`google-search.test.ts`): חיפוש "Weather Tel Aviv" באפליקציית Google, עם Selectors מה-UI hierarchy, `appWaitActivity: '*'` ו-`forceAppLaunch`. [נבדק, עבר]
7. **סקריפטי npm** נקיים ועקביים (24 סקריפטים, כולם מצביעים לקבצים קיימים). `allure:clean` עובד גם ב-Windows (`fs.rmSync`).
8. **גרסאות ותיעוד:** יומן `UPGRADE_LOG.md`, דרישות `UPGRADE_REQUIREMENTS.md`, אפשרות חזרה ב-git לכל שלב.

### 4.5 סקריפטים עיקריים

```bash
npm run typecheck            # tsc --noEmit
npm run test:unit            # בדיקות ConfigManager, בלי מכשיר
npm run test:simple          # Settings, אמולטור יחיד
npm run test:google          # אפליקציית Google
npm run test:multi           # 2 מכשירים במקביל
npm run test:sequential      # 2 מכשירים אחד אחרי השני
npm run test:settings-nav:parallel
npm run test:google:allure   # עם דוח Allure (כל סקריפט קיים גם עם :allure)
npm run allure:report && npm run allure:open
npm run allure:clean
```

---

## 5. מה צריך לעשות בפרויקט החדש (צ'קליסט חיבור)

### 5.1 גרסאות ותלויות

- [ ] Node ≥ 20.20.2 (או הגרסה שהפרויקט החדש דורש; ודא שהיא תואמת למה שמותקן).
- [ ] אם הפרויקט החדש משתמש ב-WDIO עם `wdio.conf.ts` (Test Runner): לוודא שגרסת `@wdio/*` תואמת ל-Appium 3.5.2. WDIO 8 ו-9 מדברים W3C ועובדים מול Appium 3.
- [ ] אם הפרויקט החדש משתמש ב-`appium-webdriveragent`, `java-client` או Selenium/Java/Python במקום WDIO: אותו שרת Appium עובד איתם, ורק ה-Capabilities והכתובת משתנים (סעיף 5.2).
- [ ] `npm install` ואז `npx tsc --noEmit` (אם TypeScript).
- [ ] אם מופיעה שגיאת ESM/CJS (`ERR_REQUIRE_ESM`, `TS1479`, `TS5095`): ראה סעיף 4.2.

### 5.2 כתובת השרת (איפה לשנות)

הפרויקט החדש חייב להצביע ל:

| שדה | ערך |
|---|---|
| protocol | `http` |
| hostname | `localhost` |
| port | `4723` |
| path | `/` (**לא** `/wd/hub`, אלא אם מפעילים `appium --base-path /wd/hub`) |

- שגיאת `404`/`unknown command` על `/session` ברוב המקרים נובעת מ-path שגוי. תיקון: או להשתמש ב-`/`, או להפעיל את Appium עם `--base-path /wd/hub`.
- WDIO Test Runner: `hostname`, `port`, `path` ב-`wdio.conf.ts` (בלי `services: ['appium']`, כי השרת כבר רץ בנפרד).
- אם הפרויקט החדש מפעיל Appium בעצמו (service) ויוצא Port התנגשות: להסיר את ה-service או להשתמש בפורט אחר.

### 5.3 Capabilities למכשירים שלך

בסיס לכל Session (Appium 3 דורש Prefix `appium:`):

```ts
const base = {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:newCommandTimeout': 300,
  'appium:autoGrantPermissions': true,
};
```

למכשיר ספציפי (להוסיף ל-`base`):

| מכשיר | `appium:udid` | `appium:deviceName` | `appium:platformVersion` | `appium:systemPort` |
|---|---|---|---|---|
| Pixel 7 | `emulator-5554` | `Pixel_7` | `14` | `8201` |
| Pixel 8 Pro | `emulator-5556` | `Pixel_8_Pro` | `14` | `8202` |

- `systemPort` ב-`8201`/`8202` הוא **המלצה שתוכננה** (שלב 8). בפרויקט הקיים לא הוגדר, ובהרצות מקביליות על שני האמולטורים הבדיקות עברו בלעדיו [נבדק]. עדיף להגדיר, כדי למנוע התנגשות פורטים בהרצה מקבילית.
- בלי `appium:udid` Appium בוחר מכשיר ראשון מחובר. בהרצה על שני אמולטורים חייבים `udid` נפרד לכל Session. אין לשתף Driver או `systemPort` בין Sessions.
- `platformVersion` הוא `14` בפועל (API 34).
- בקובץ `multi-device.config.ts` הוגדרו `platformVersion: '14'` לשני המכשירים.

### 5.4 הגדרת האפליקציה בפרויקט החדש

יש שתי דרכים, ובוחרים אחת:

**א. אפליקציה שכבר מותקנת על האמולטור (או שמותקנת מראש):**
```ts
'appium:appPackage': '<package>',
'appium:appActivity': '<main activity>',
'appium:appWaitActivity': '*',      // כשה-Activity הראשון אינו הצפוי
'appium:noReset': true,             // לא לאפס מצב/נתונים
```

**ב. התקנה אוטומטית מ-APK בזמן יצירת ה-Session:**
```ts
'appium:app': '/absolute/path/to/app.apk',
```
- הנתיב צריך להיות **מוחלט** (או יחסי לתיקיית העבודה של Appium, לא של הפרויקט).
- מיקום APK-ים בפרויקט הקיים: `/home/shlomot/Perfecto Mobile/apps/`.
  - `ApiDemos-debug.apk` תקין (package `io.appium.android.apis`, activity `.ApiDemos`).
  - `GoogleCalculator.apk` קיים (56KB), לא נבדק כאן.
  - `Calculator.apk` **ריק (0 בייט)**, לא לשימוש.
- למציאת `appPackage` ו-`appActivity` של אפליקציה: `adb shell dumpsys window | grep -E "mCurrentFocus"` כשהיא פתוחה, או `aapt dump badging app.apk`.

**הערות שנלמדו בדרך:**
- `local.config.ts` מגדיר `'appium:browserName': 'Chrome'` כברירת מחדל. אם משתמשים ב-`appPackage` או `app`, חייבים להסיר את ה-`browserName` (בטסט Google מאפסים אותו ל-`undefined`). אחרת Appium ינסה לפתוח דפדפן.
- `appium:chromedriverAutodownload: true` מופיע בקונפיגורציית ברירת המחדל (נדרש רק לעבודה עם Chrome או WebView). [לא נבדק מאוחר יותר]
- `forceAppLaunch` ו-`shouldTerminateApp` שימשו כדי להבטיח שהאפליקציה מתחילה נקייה.

### 5.5 דוגמה מלאה ליצירת Session (WDIO 9)

```ts
import { remote } from 'webdriverio';

const driver = await remote({
  protocol: 'http',
  hostname: 'localhost',
  port: 4723,
  path: '/',
  logLevel: 'warn',
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  capabilities: {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:udid': 'emulator-5554',
    'appium:deviceName': 'Pixel_7',
    'appium:platformVersion': '14',
    'appium:systemPort': 8201,
    'appium:newCommandTimeout': 300,
    'appium:autoGrantPermissions': true,
    'appium:app': '/home/shlomot/Perfecto Mobile/apps/ApiDemos-debug.apk',
  },
});
// ...
await driver.deleteSession(); // תמיד, גם בכישלון (finally / after)
```

הערות WDIO 9: הטיפוס `RemoteOptions` **הוסר** מהייצוא, ולכן משתמשים ב-`Parameters<typeof remote>[0]`. את `driver` מטייפים כ-`WebdriverIO.Browser`.

### 5.6 הרצה מקבילית על שני האמולטורים

- Session נפרד לכל מכשיר, עם `udid` ו-`systemPort` ייחודיים. סוגרים את שני ה-Sessions גם בכישלון.
- דפוס שעבד: פונקציית טסט למכשיר אחד, ו-`Promise.all` על המכשירים (`multi-device.test.ts`), או הרצה בתוך Mocha `describe` לכל מכשיר.
- **בעיה ידועה ב-Allure:** `allure.step()` מקבילים בתוך אותו Mocha `it` מתערבבים בין מכשירים (צעדים וצילומים מקוננים תחת מכשיר אחר). הפתרון המומלץ: Test נפרד לכל מכשיר (`it`/`describe` לכל מכשיר), ולא `Promise.all` בתוך Test אחד. [תוכנן בשלבים 14 ו-18, לא מומש]
- `Promise.all` יחיד שמחזיר `allPassed` מסתיר איזה מכשיר נכשל. עדיף תוצאה נפרדת לכל מכשיר.

### 5.7 Allure ודוחות

- התקנה: `allure-mocha` ו-`allure-commandline`, והרצה עם `--reporter allure-mocha`.
- תוצאות נכתבות ל-`allure-results/`. דוח: `allure generate allure-results --clean -o allure-report` ואז `allure open allure-report`. הפקודה `allure:report`/`:open`/`:serve` **לא הורצה** [לא נבדק]. נבדקה רק יצירת קבצי תוצאות.
- צילום מסך: `driver.saveScreenshot(path)` או `driver.takeScreenshot()` (base64) ואז `allure.attachment(name, Buffer.from(b64, 'base64'), 'image/png')`.
- ב-`.gitignore`: `allure-results/` ו-`screenshots/` מוחרגים.

### 5.8 Perfecto Cloud (אם צריך)

- **לא אומת בהרצה אמיתית** ואין להתייחס לזה כנתמך. חסרים Cloud Name ו-Security Token אמיתיים.
- כתובת שנבנתה בקוד: `https://<cloudName>.perfectomobile.com:443/nexperience/perfectomobile/wd/hub`. **לא אומתה מול התיעוד העדכני של Perfecto.**
- Capabilities שהוגדרו בקובץ (טיוטה בלבד): Android `13` Samsung `Galaxy S.*`, iOS `17` Apple `iPhone.*`. Capabilities מקומיים **לא** מתאימים אוטומטית ל-Perfecto (נדרשים `perfecto:options`, `securityToken` ואפליקציה מה-Repository בפורמט `PRIVATE:`).
- ה-Token נקרא מ-`PERFECTO_SECURITY_TOKEN` ב-`.env`. אסור להכניס אותו ל-Git או ללוגים.

---

## 6. מלכודות שכבר נתקלנו בהן

| בעיה | סיבה | פתרון |
|---|---|---|
| `ECONNREFUSED 127.0.0.1:4723` | Appium לא רץ (נסגר עם הטרמינל) | `appium --port 4723` בטרמינל נפרד |
| אין מכשירים ב-`adb devices` | האמולטורים נסגרו | הפעלה עם `-port` (סעיף 3) |
| `TS5095` ב-`tsc` | `commonjs` + `bundler` | `module` ו-`moduleResolution` = `NodeNext` |
| `TS1479` | `Node16` מול חבילת ESM | `NodeNext` (דורש Node ≥ 20.19) |
| `RemoteOptions` לא קיים | הוסר ב-WDIO 9 | `Parameters<typeof remote>[0]` |
| נפתח Chrome במקום האפליקציה | `browserName: 'Chrome'` בברירת המחדל | להסיר/לאפס `browserName` |
| `NoSuchElement` בהתחלת האפליקציה | האפליקציה עוד לא נטענה | המתנה לתנאי (`waitForDisplayed`/`waitUntil`), לא `pause` קבוע |
| טסט `apidemos`: `"05. Custom Adapter"` לא נמצא | **סיבה לא נחקרה** (נכשל גם לפני כל שינוי) | לא פתור |
| `Calculator.apk` | קובץ ריק (0 בייט) | להשתמש ב-`GoogleCalculator.apk` או בקובץ חדש |
| סשן נתקע בין הרצות | Session שלא נסגר | `deleteSession()` ב-`after`/`finally` |
| קואורדינטות קשיחות (`350,1400 → 350,400`) | טסט Settings בנוי למסך אחד | להשתמש באחוזי מסך או `mobile: scrollGesture` |

---

## 7. סיכום מה לעשות בפועל בפרויקט החדש (קצר)

1. להפעיל 2 אמולטורים ו-Appium (סעיף 3), ולוודא `adb devices` ו-`/status`.
2. `npm install` בפרויקט החדש, ולוודא Node ≥ 20.20.2.
3. להצביע ל-`http://localhost:4723/` (path `/`), ולהסיר הפעלה עצמית של Appium בפרויקט אם קיימת.
4. להגדיר Capabilities: `platformName: Android`, `appium:automationName: UiAutomator2`, `appium:udid` (`emulator-5554` / `emulator-5556`), `appium:deviceName`, `appium:platformVersion: 14`, `appium:systemPort` ייחודי (8201 / 8202), ו-`appium:app` (נתיב APK מוחלט) או `appPackage` + `appActivity`.
5. להשתמש ב-Prefix `appium:` לכל Capability שאינו `platformName`.
6. להתאים `tsconfig`/Mocha (סעיף 4.2) אם הפרויקט TypeScript עם CommonJS.
7. להוסיף `allure-mocha` אם רוצים דוחות, ולהעתיק את `ConfigManager` (`src/core/ConfigManager.ts` + `src/types/Config.types.ts`) אם רוצים `.env`.
8. להריץ קודם טסט Smoke על מכשיר אחד, ורק אחר כך על שניים במקביל.

---

## 8. מה לא אומת ופתוח

- Perfecto (Cloud Name, Token, כתובת, Capabilities): לא הורץ בפועל.
- iOS: לא נבדק כלל (אין macOS). הקונפיגורציה ב-`local.config.ts` היא טיוטה.
- `DriverFactory`, `DeviceManager`, `MobileActions`, `WaitUtils`, `BasePage`/POM, `GestureUtils`, `Logger`, Hooks: **טרם נבנו** (שלבים 7 עד 16 בתוכנית).
- `apidemos` נכשל מהבסיס, והסיבה לא נחקרה.
- לאחר שדרוג WDIO 9 (שלב 5) רצו רק `simple` ו-`google`. בדיקות המכשירים המרובים לא הורצו שוב מאז.
- `npm audit`: 18 פגיעויות (5 בינוניות, 13 גבוהות) בתלויות עקיפות, לא טופלו.
- Windows: לא נבדק.
- `allure:report`, `allure:open`, `allure:serve` לא הורצו.
- אפליקציה אמיתית נוספת מעבר ל-ApiDemos, Settings ו-Google: טרם נבחרה (שלב 17).

---

## 9. קבצים שכדאי להעתיק או לקרוא מהפרויקט הקיים

| קובץ | למה |
|---|---|
| `src/core/ConfigManager.ts`, `src/types/Config.types.ts` | טעינת `.env` וולידציה, בלי תלויות חיצוניות |
| `tests/unit/config-manager.test.ts` | דוגמה לבדיקות יחידה |
| `config/multi-device.config.ts` | הגדרות שני האמולטורים |
| `utils/driver-helper.ts` | יצירת Driver, Retry, צילום מסך |
| `tests/settings-navigation-parallel.test.ts` | דוגמה להרצה מקבילית עם Allure וצילומים |
| `tests/google-search.test.ts` | דוגמה לאפליקציה אמיתית עם Selectors יציבים |
| `.mocharc.json`, `tsconfig.json`, `.env.example` | תצורה מוכנה |
| `UPGRADE_REQUIREMENTS.md`, `UPGRADE_LOG.md` | התוכנית המלאה (22 שלבים) ויומן הביצוע |
