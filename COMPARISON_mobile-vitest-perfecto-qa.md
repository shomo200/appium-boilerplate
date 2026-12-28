# השוואה: `mobile-vitest-perfecto-qa` מול הפרויקט הקיים (מצב נכון ל-2026-12-27)

התיקייה `mobile-vitest-perfecto-qa` נקראה במלואה (19 קבצים, כ-570 שורות) ולא הורצה: אין בה `node_modules` ולא `package-lock.json`, והלוקייטורים בה הם placeholders. כל מה שנכתב עליה הוא מקריאת קוד, אלא אם מסומן אחרת.
הפרויקט הקיים הורץ בפועל על המכשיר הפיזי.

## 1. תקציר

- שישה מתוך שבעת היתרונות המרכזיים של התיקייה החדשה **יושמו בפרויקט הקיים** והורצו על מכשיר פיזי.
- נשארו **יתרונות שטרם יושמו**, בעיקר סביב CI, העלאת גרסאות לפי build, sharding ותמיכת iOS (סעיף 3).
- התיקייה החדשה עצמה לא שונתה ועדיין אינה בשימוש.

## 2. סטטוס כל יתרון של התיקייה החדשה

| # | יתרון | סטטוס | איפה בפרויקט הקיים | הערות |
|---|---|---|---|---|
| 1 | מטריצת מכשירים (`devices.json`, תגיות, `enabled`) | **יושם** | `config/devices/devices.json`, `devices.ts` | `DEVICE_TAG` ו-`TARGET_DEVICES` עובדים. נבדק רק עם מכשיר אחד. |
| 2 | הרצה מקבילית על כמה מכשירים | **יושם, לא נבדק מקבילית** | `config/vitest/wdio.matrix.vitest.conf.ts` | capability אחד למכשיר. `wdio:maxInstances: 1` לכל מכשיר. לא הורצו שני מכשירים בו-זמנית. |
| 3 | Sharding ו-retry ב-CI | **חלקי** | `vitestOpts.retry` | `retry: 1` רק כש-`CI` מוגדר. sharding לא יושם ולא נבדק עם ה-runner של WebdriverIO. |
| 4 | Perfecto Smart Reporting | **יושם, בתיקון** | `tests-vitest/support/perfecto.reporter.ts` | נשלחו `mobile:test:start`, `mobile:step:start` ו-`mobile:test:end` בלי שגיאות. בכשל נשלח `success:false` עם הסיבה. לא נבדק איך זה נראה ב-UI של Perfecto. |
| 5 | Allure (steps, צילום, היסטוריה) | **יושם, בשינוי** | `@wdio/allure-reporter`, `allurerc.mjs` | steps, קישור ל-Perfecto וצילום מסך בשלב שנכשל. ההיסטוריה נשמרת בקובץ מקומי בלבד. |
| 6 | העלאת APK/IPA | **יושם, לא נבדק** | `scripts/upload-perfecto.ts` | הכתובת והכותרת אומתו בקריאה (GET) שחזרה 200. פורמט ה-POST לא נבדק. |
| 7 | Page Object עם fallback selectors | **יושם, בפשטות** | `tests-vitest/support/base.page.ts`, `pages/login.page.ts` | רשימת fallbacks ללוקייטור. ה-fallback משמש בפועל לשני ה-IDs עם הכתיב `forget`/`forgot`. |
| 8 | Steps כשכבה נפרדת | **יושם** | `tests-vitest/android/app/steps/auth.steps.ts`, `support/step.ts` | כל שלב מדווח ל-Allure ול-Perfecto. |
| 9 | משתמש בדיקה לכל מכשיר | **יושם** | `config/test-users.ts` | `TEST_USERS_JSON` או `config/test-users.json`. בלי מיפוי: משתמש placeholder לא תקין, עם אזהרה (בתיקייה החדשה נבחרו פרטי התחברות שנראים אמיתיים בשקט). |
| 10 | Session לכל טסט | **יושם, כברירת מחדל** | `tests-vitest/support/setup.ts` | `reloadSession()` לפני כל טסט חוץ מהראשון. `SESSION_PER_TEST=false` מכבה. עלות: כ-5 דקות ל-3 טסטים. |
| 11 | השהיית jitter בפתיחת session | **לא יושם** | | ראה סעיף 3. |
| 12 | `ELEMENT` הישן עם WebdriverIO 9 | **נפתר אחרת** | `wdio.shared.perfecto.conf.ts` | בגרסה 9.33.1 הקוד מקבל את המפתח הישן (אומת בקוד). אצלנו נשארנו ב-WebdriverIO 10 עם `transformResponse`, ואומת בריצה. |

## 3. יתרונות שעדיין לא יושמו, והמלצה

| יתרון | מה זה נותן | המלצה | נימוק |
|---|---|---|---|
| **Workflow ל-CI** (העלאה, הרצה, איחוד דוחות) | הרצה אוטומטית בכל גרסה חדשה | **כן, בהמשך ובגרסה פשוטה** | ה-workflow המקורי לא ניתן להעתקה כמו שהוא (ראה סעיף 6). כדאי רק אחרי שיש משתמש אמיתי ב-secret `TEST_USERS_JSON` ומדיניות נעילת חשבון ידועה. בלי פרסום ל-GitHub Pages. |
| **העלאה ל-locator ייחודי לכל build** (`PUBLIC:apps/...-<run_id>.apk`) | לא דורסים את `PUBLIC:app.apk`, אפשר להצמיד הרצה לגרסה, אפשר להשוות גרסאות | **כן, בעדיפות גבוהה** | הסקריפט שלנו כברירת מחדל דורס `PUBLIC:app.apk` (`override: true`). כדאי להעלות ל-locator עם מזהה build ולהעביר אותו דרך `PERFECTO_APP`. לפני כן לוודא את ה-POST על locator זמני. |
| **Sharding** (`--shard=N/M`) | חלוקת קובצי spec בין jobs | **לא עכשיו** | יש spec אחד. לא נבדק שה-runner של WebdriverIO תומך בדגל. כדאי לחזור לזה כשיהיו הרבה specs. |
| **סלקטורים לפי פלטפורמה** (`android`/`ios`/`common`) | אותו Page Object לשתי פלטפורמות | **כשנגיע ל-iOS** | כרגע יש רק אפליקציית Android. |
| **iOS במטריצה** | הרצה על iPhone | **כשיש IPA** | אין IPA של Discount, ולכן אין מה להריץ. |
| **Jitter בפתיחת session** (עד 1.5 שניות) | פחות עומס בפתיחה מקבילית | **לא** | לא נתקלנו בבעיה. נוסיף רק אם יופיעו שגיאות `device in use` בהרצה מקבילית. |
| **`withRetry` על `tap`/`type`** | ניסיון חוזר פנימי | **לא** | ל-Vitest יש `retry` ברמת הטסט. retry פנימי יסתיר כשלים אמיתיים. |
| **פרסום Allure ל-GitHub Pages** | דוח זמין בדפדפן | **לא** | הדוח כולל צילומי מסך של אפליקציה בנקאית. אם בכל זאת, רק ב-repo פרטי עם גישה מוגבלת. |
| **דוח JSON** (`reports/test-results.json`) | קובץ תוצאות למכונה | **לא עכשיו** | אין צורך. Allure מכסה, ואפשר להוסיף ב-`vitestOpts.reporters` אם יידרש. |
| **היסטוריית Allure משותפת בין מכונות** | מגמות לאורך זמן | **בהמשך, עם ה-CI** | כרגע ההיסטוריה ב-`reports/allure-history.jsonl` מקומית ומתעדכנת רק על המחשב שמריץ. |

## 4. הבדלי קונפיגורציה (מצב נוכחי)

| נושא | התיקייה החדשה | הפרויקט הקיים |
|---|---|---|
| WebdriverIO | `^9.4.0`, `remote()` ישיר | `@wdio/cli` 10.2 עם runner |
| Vitest | `vitest run` רגיל | `@wdio/vitest-framework` |
| Globals | `driver` מ-fixture | `driver`, `$`, `$$`, `expect` גלובליים |
| Node / TypeScript | 22 / `^5.7.2` | 24 / `^7.0.2` |
| Lint | אין | Biome + `tsc` |
| בחירת מכשיר | `devices.json` + env | **גם כן**: `config/devices/devices.json` + `TARGET_DEVICES`/`DEVICE_TAG` |
| מכשיר | יצרן, דגם (regex), גרסה בתוך `perfecto:options` | `appium:udid` לפיזי. `perfecto:useVirtualDevice`, `perfecto:manufacturer`, `perfecto:model`, `perfecto:platformVersion` ברמה העליונה לוירטואלי |
| אפליקציה | `appium:app` מ-`CLOUD_ANDROID_APP_ID` | `appium:app` מ-`PERFECTO_APP` (ברירת מחדל `PUBLIC:app.apk`) |
| משתני סביבה | `PERFECTO_CLOUD_NAME`, `PERFECTO_SECURITY_TOKEN` | `PERFECTO_CLOUD`, `PERFECTO_TOKEN` (+ `PERFECTO_DEVICE_ID`, `PERFECTO_APP`, `SESSION_PER_TEST`, `TARGET_DEVICES`, `DEVICE_TAG`, `CLOUD_MAX_DEVICES`) |
| `.env` | אין טעינה | נטען אוטומטית, ושגיאה אם הטוקן חסר |
| דוחות | default + JSON + `allure-vitest` | Vitest + `@wdio/allure-reporter` |
| `.gitignore` | `reports/`, `builds/*`, `test-users.json`, `.env` | **גם כן** (`reports/`, `builds/`, `config/test-users.json`, `.env`) |

## 5. הבדלי תבנית הרצה וחיבור (מצב נוכחי)

| נושא | התיקייה החדשה | הפרויקט הקיים |
|---|---|---|
| Session | לכל טסט | **גם כן** (כל טסט חוץ מהראשון), בכיבוי אפשרי |
| הרצה | `npm run test:cloud` | `npm test`, `npm run test:real`, `npm run test:virtual` |
| מבנה טסט | `appTest(...)` עם fixtures | `describe`/`test` עם `AuthSteps` ו-`LoginPage` |
| דיווח צעדים | `perfecto:report:*` | `mobile:test:*` / `mobile:step:*` (הפקודות של ה-SDK של Perfecto) |
| העלאת אפליקציה | סקריפט + workflow | סקריפט בלבד, בלי CI |
| CI | workflow בתיקייה | אין workflow לטסטים |

## 6. בעיות בתיקייה החדשה

מסומן מה אומת מאז הגרסה הקודמת של המסמך.

1. **Workflow במקום שגוי.** `.github/workflows/` בתוך תיקיית משנה, ו-GitHub מריץ workflows רק מהשורש.
2. **`npm ci` ייכשל.** אין `package-lock.json`.
3. **כל הלוקייטורים והנתונים הם placeholders** (`com.example.app`, `~email-input`, `qa@example.com`). במסך שלנו שלושה שדות (תעודת זהות, סיסמה, קוד מזהה).
4. **משתמש ברירת מחדל שנראה אמיתי** (`qa@example.com` / `Password123!`) מסתיר מיפוי חסר.
5. **פקודות הדיווח שגויות** (אומת). התיקייה משתמשת ב-`perfecto:report:testStart` וכו', ו-SDK של Perfecto משתמש ב-`mobile:test:start`, `mobile:step:start`, `mobile:step:end`, `mobile:test:end`.
6. **`testEnd` עלול לדווח כשל תמיד** (אומת עקרונית). `task.result.state` אינו סופי בתוך ה-teardown. אצלנו הכשל נקבע לפי `task.result.errors`, ובדקנו גם הצלחה וגם כשל.
7. **אין `udid` ואין `useVirtualDevice`.** לא ניתן להצמיד למכשיר מסוים.
8. **מבנה ה-capabilities שונה ממה שעובד אצלנו** ולא נבדק. הדגם והיצרן בתוך `perfecto:options`.
9. **העלאה:** הכתובת והכותרת אומתו (GET, 200). פורמט ה-POST עדיין לא אומת בשום מקום.
10. **אין הגנה מנעילת חשבון.** הטסט "invalid credentials" נשלח בלי הגבלה.
11. **Allure CLI:** אצלנו `allure generate reports/allure-results --clean` עובד עם `allure` 3. ב-`allure-vitest` שבתיקייה החדשה לא נבדק כלום.

## 7. מה יש בפרויקט הקיים ואין בתיקייה החדשה

| נושא | פירוט |
|---|---|
| חיבור מאומת ל-Discount | `PUBLIC:app.apk` מותקן ומופעל (`com.ideomobile.discount.stage`) על מכשיר פיזי. על Virtual האפליקציה נתקעת ב-splash. |
| לוקייטורים אמיתיים של מסך הלוגאין | `LoginButton`, `text_input_edit_text_layout` (לפי סדר), `forgetPasswordButton`, `forgetIdentifyCode` |
| תיקון `ELEMENT` | `transformResponse` ב-`wdio.shared.perfecto.conf.ts` |
| מכשיר פיזי לפי `udid` ו-Virtual Device | בקונפיג ובמטריצה (Virtual כבוי כברירת מחדל) |
| iOS | קונפיגים וטסטי smoke (לא ל-Discount) |
| שלוש סביבות הרצה | Mocha, Cucumber, Vitest |
| `.env` ובדיקת טוקן | טעינה אוטומטית ושגיאה ברורה |
| הסתרת הטוקן בלוגים | ה-`securityToken` מוחלף ב-`***` |
| Biome + `tsc` | `npm run lint` עובר |
| Node 24 + TypeScript 7 | מתועד ב-`UPGRADE_NODE24_TS7.md` |
| תיעוד ונעילת תלויות | `README.md`, `ARCHITECTURE.md`, `package-lock.json` |
| הרצה בפועל | הטסטים רצו על מכשיר פיזי עם דיווח ל-Perfecto וצילום מסך בכשל |

## 8. לא נבדק עדיין

- הרצה על שני מכשירים בו-זמנית.
- ה-POST של העלאת APK.
- המראה של ה-Smart Report בתוך ה-UI של Perfecto.
- sharding.
- Virtual Device מגיע למסך הלוגאין.

## 9. סיכום המלצות

**ליישם:**
1. העלאה ל-locator ייחודי לכל build, והעברתו ב-`PERFECTO_APP`, אחרי בדיקת ה-POST על locator זמני.
2. Workflow פשוט ב-`.github/workflows/` בשורש, כשיש משתמש אמיתי ב-secrets וידועה מדיניות הנעילה. בלי Pages.
3. סלקטורים לפי פלטפורמה והוספת iOS למטריצה, כשיהיה IPA.

**לא ליישם:**
- jitter, `withRetry` פנימי, פרסום Allure ל-Pages, דוח JSON, והעתקת ה-workflow והלוקייטורים של התיקייה החדשה כמות שהם.

**החלטה פתוחה:** Session לכל טסט פעיל כברירת מחדל, אבל מוסיף כדקה לכל טסט. כשהסוויטה תגדל כדאי להפוך את ברירת המחדל לכבויה ולהפעיל רק בטסטים שדורשים מצב נקי.
