# שדרוג ושיפוץ הפרויקט (2026-12-17)

מסמך זה מתעד את כל העבודה: שדרוג Node, TypeScript והתלויות, בדיקה מול Perfecto, וניקוי הפרויקט להרצה מול Perfecto בלבד.

## 1. שדרוגים

| נושא | לפני | אחרי |
|---|---|---|
| Node | `>=20.19.0` (מותקן 20.20.2) | `>=24.22.1` (מותקן 24.24.0) |
| TypeScript | 5.9.3 | 7.0.2 |
| WebdriverIO | 9.x | 10.2.0 |
| `@types/node` | עקיף | `^24.0.0` (תואם ל-Node 24) |

- `engines.node` הוא `>=24.22.1` ולא סתם `24`, כי WebdriverIO 10 מצהיר על `>=22.23.4 <23 || >=24.22.1 <25 || >=26.12.1`.
- `.nvmrc` הוא `24`.
- **Node 24 הוא עכשיו ברירת המחדל במחשב** (בטרמינלים חדשים). הוא מותקן ב-`~/.local/node/node-v24.24.0-linux-x64`, עם קישור `~/.local/node/current`, ושורת `export PATH="$HOME/.local/node/current/bin:$PATH"` נוספה בסוף `~/.bashrc`. טרמינלים שכבר פתוחים צריכים `source ~/.bashrc` או פתיחה מחדש. Node 20 המערכתי ב-`/usr/bin/node` לא שונה.
- `package-lock.json` נוצר מחדש. ההתקנה בוצעה עם `--ignore-scripts` (ראה ספקות).

## 2. בדיקות מול Perfecto

הרצתי את שלושת המכשירים בפועל, על Node 24, בגרסאות החדשות:

| פקודה | מכשיר | תוצאה |
|---|---|---|
| `npm run android.perfecto` | Android אמיתי (`PERFECTO_DEVICE_ID`) | עבר |
| `npm run android.perfecto.virtual` | Android וירטואלי (Pixel 10, Android 17) | עבר |
| `npm run ios.perfecto` | iOS אמיתי (`PERFECTO_IOS_DEVICE_ID`) | עבר |

ההרצה הסופית נעשתה אחרי כל הניקוי, והשלוש עברו.

### בעיות שנמצאו ותוקנו

1. **`driver.getCurrentPackage()` ו-`driver.pressKeyCode()` נכשלו על Android.** WebdriverIO 10 שולח אותן כפקודות `mobile: getCurrentPackage` ו-`mobile: pressKey`, ו-Perfecto מחזיר `No command found for signature`. החיבור וה-session עבדו, רק הפקודות נכשלו. הפתרון בטסט Android:
   - החבילה שבחזית נקראת מה-page source (שורש ה-XML).
   - לחיצת HOME נעשית עם `mobile:presskey` של Perfecto.
2. **במכשיר הווירטואלי `mobile:presskey` לא משפיע** (החבילה נשארת Settings), וב-`mobile: shell` במכשיר האמיתי Perfecto לא מממש. לכן בטסט יש `pressHome`: קודם `mobile:presskey`, ואם המכשיר לא עזב את Settings תוך 5 שניות, fallback ל-`mobile: shell` עם `input keyevent 3`. נבדק על שני סוגי המכשירים.
3. **הטוקן של Perfecto הודפס ללוג.** שני הטסטים הדפיסו `JSON.stringify(driver.capabilities)`, והשדה `securityToken` יצא בטקסט גלוי (גם ל-CI). הטוקן מוסווה עכשיו ב-`***`. אחרי התיקון חיפשתי את הטוקן בלוגי ההרצה ולא נמצא. הלוגים הזמניים שנוצרו לפני התיקון נמחקו.

### על הדוחות

- הדוח היחיד שנוצר מקומית הוא פלט `spec reporter` בקונסול (שמות הטסטים, `✓`/`✖`, סיכום `Spec Files: 1 passed`). הוא נוצר בכל ההרצות.
- **לא בדקתי את הדוח בתוך Perfecto** (אין לי גישה לממשק שלו), ואין קובץ דוח מקומי. Allure הוסר יחד עם ה-config המקומי שהשתמש בו.

## 3. ניקוי הפרויקט

- **הוסר `ts-node`.** הוא לא עבד עם TypeScript 7 (קרס עם `Cannot read properties of undefined (reading 'fileExists')`), ו-WebdriverIO מריץ TypeScript דרך `tsx`.
- **נמחקו קבצי config של הספקים האחרים:** `config/saucelabs`, `config/browserstack`, `config/lambdatest`, `config/testingbot`, כל `config/wdio.*.conf.ts` המקומיים (Android/iOS, אפליקציה/דפדפן/Cucumber/multi) ו-`wdio.shared.local.appium.conf.ts`.
- **נמחקו הקבצים שאיש כבר לא יכול להריץ** (בחרת "למחוק הכל"): טסטי אפליקציית הדמו (`tests/specs`, `features`, `steps`, `pageobjects`, `screenobjects`, `helpers`), `apps/` (קובץ ה-APK של אפליקציית הדמו) ו-`scripts/push_apps_to_sauce_storage.sh`.
- **נמחקו שני ה-workflows הישנים** `e2e-android-app.yml` ו-`e2e-ios-app.yml`: הם הריצו Sauce Labs. לא החלפתי אותם ב-workflow חדש (ראה ספקות). `expense.yml`, `labeler.yml`, `dependabot.yml`, `stale.yml` ותבניות ה-issues נשארו כי הם לא קשורים להרצת הטסטים.
- **נמחקו מסמכים שכבר לא נכונים:** `MIGRATION_GUIDE_NEW_PROJECT.md` (תיאר אמולטורים מקומיים, שרת Appium ו-Allure), `docs/FAQ.md` ו-`docs/TIPS_TRICKS.md` (על Appium מקומי ואפליקציית הדמו). הכל נשמר בהיסטוריית git.
- **`EXECUTION_LOG.md`, `UPDATE_REPORT.md` ו-`עבור למידה.md`** כבר היו מחוקים מהעץ לפני העבודה הזו (לא על ידי).
- **תלויות שהוסרו:** Allure (reporter ו-CLI), `appium` וכל הדרייברים שלו, `appium-inspector-plugin`, `@wdio/appium-service`, `@wdio/cucumber-framework`, שירותי Sauce/BrowserStack/TestingBot/LambdaTest, `eslint-plugin-wdio`, `ts-node`. נשארו: `@wdio/cli`, `@wdio/globals`, `@wdio/local-runner`, `@wdio/mocha-framework`, `@wdio/spec-reporter`, `typescript`, `@types/node`, `@biomejs/biome`. ההרצה מול Perfecto לא צריכה Appium מקומי, כי Appium רץ בענן. ההתקנה ירדה מכ-1,200 חבילות ל-385.
- **`config/wdio.shared.conf.ts` קוצר:** הוסרו הערות שהפנו לקבצים שנמחקו, וה-`baseUrl` של אתר הדמו.
- **`package.json`:** התיאור והמילות המפתח עודכנו ל-Perfecto, והסקריפטים הם:
  `android.perfecto`, `android.perfecto.virtual` (נוסף, ה-config שלו כבר היה קיים), `ios.perfecto`, `typecheck`, `lint`, `lint:fix`.
- **`.gitignore`:** הוסרו `apps/`, `chromeDriver` ו-`allure-*`.
- **תיעוד:** `README.md` ו-`ARCHITECTURE.md` נכתבו מחדש בהתאם למצב הנוכחי. `README.md` הוא באנגלית כמו המקור.

## 4. איכות ואבטחה

### Lint

`@typescript-eslint` לא תומך ב-TypeScript 7: הגרסה האחרונה (8.76.0) וגם ה-canary שלה דורשים `typescript <6.1.0`, ולכן לא ניתן לשלב אותם. במקום זה הותקן **Biome** (`@biomejs/biome`), שלא תלוי במהדר של TypeScript.

- `npm run lint` מריץ `biome check config tests` ואחריו `tsc --noEmit`.
- `npm run lint:fix` מתקן אוטומטית.
- ההגדרות ב-`biome.json` מתאימות לסגנון הקיים: 4 רווחים, גרשיים בודדים, נקודה-פסיק, שורה עד 120 תווים, כללי `recommended`.
- התוצאה: עבר נקי על 8 הקבצים שנשארו.
- `.eslintrc.cjs` נמחק, והוא גם לא עבד עם ESLint 9.

### שגיאות טיפוסים

נשארו 4 שגיאות `tsc`. תוקנו כולן:
- שלוש בקובצי Perfecto (`perfecto:options`, `perfecto:platformVersion`): נוסף `config/perfecto/perfecto-capabilities.d.ts` שמרחיב את `WebdriverIO.Capabilities` במפתחות של Perfecto (כולל `manufacturer`, `model`, `useVirtualDevice`).
- אחת ב-TestingBot: נעלמה עם מחיקת ה-config.

`npx tsc --noEmit` נקי. `skipLibCheck: true` ב-`tsconfig.json` נשאר, כי `lib.dom` ו-`@types/node` מגדירים `URLPattern` כפול והטיפוסים של WebdriverIO עצמו אינם עוברים בדיקה עם TypeScript 7.

### חולשות (`npm audit`)

- לפני: 37 (13 גבוהות, 24 בינוניות). אחרי הסרת התלויות שאינן נחוצות ו-`npm audit fix`: **18, כולן בדרגה בינונית, אפס גבוהות.**
- כל ה-18 נמצאות בעץ התלויות של WebdriverIO עצמו (`mocha`/`minimatch`, `archiver`, `cheerio`/`css-what`, `semver`, `glob`, `webdriverio`). ההצעה היחידה של `npm audit fix --force` היא לרדת ל-WebdriverIO 8, וזה לא מתאים.
- לא הוספתי `overrides` ב-`package.json`: זה היה מכריח גרסאות של חבילות שהספרייה לא נבדקה איתן.
- כל התלויות שנשארו הן של כלי פיתוח והרצה. הטסטים לא נטענים בשום שרת ולא מקבלים קלט מהרשת.

## 5. ספקות ופערים

1. **ההתקנה בוצעה עם `--ignore-scripts`.** `npm install` רגיל נכשל אצלי בבנייה של `appium-ios-tuntap` (מודול native של דרייבר ה-iOS, דורש `pkg-config` ו-`libssl-dev`). אחרי הסרת `appium` והדרייברים, המודול כבר לא בעץ, ולכן **לא בדקתי שוב `npm ci` רגיל**. ההרצה שלי עדיין עם `--ignore-scripts`, וההרצות מול Perfecto עברו. סביר שהוא יעבוד גם בלי הדגל, אבל זה לא נבדק.
2. **אין דוח מקומי.** אם אתה צריך דוח שנשמר בקובץ (JUnit, Allure או אחר), צריך להוסיף reporter. כרגע התוצאות נראות רק בקונסול וב-Perfecto, ולא בדקתי את הדוח ב-Perfecto.
3. **אין workflow ב-GitHub שמריץ את הטסטים.** מחקתי את שני הישנים. workflow חדש ל-Perfecto דורש להגדיר secrets (`PERFECTO_TOKEN` ועוד) ב-GitHub, ולכן לא יצרתי אחד.
4. **רמת הלוג `debug`** ב-`wdio.shared.conf.ts` נשארה. הלוגים ארוכים, ו-WebdriverIO מדפיס בהם בקשות לענן. אחרי התיקון הטוקן לא מופיע בהם, אבל כדאי להוריד ל-`info` ב-CI.
5. **ברירת המחדל של `PERFECTO_DEVICE_ID`, `PERFECTO_IOS_DEVICE_ID` ו-`PERFECTO_CLOUD` מוטמעת בקובצי ה-config** (מזהי מכשירים של הארגון). זה היה כך גם קודם. אם הריפו יתפרסם, כדאי להוציא אותם משם.
6. **הבדיקות הן בדיקות חיבור (smoke) בלבד**, על אפליקציות המערכת (Settings ב-Android, Preferences ב-iOS). אין עדיין טסט של אפליקציה אמיתית.
7. **TypeScript 7 חדש מאוד.** הפרויקט עובר איתו, אבל כלים שתלויים ב-API של המהדר (כמו typescript-eslint ו-`ts-node`) לא עובדים איתו.

## 6. שלוש סביבות בדיקה: Mocha, Cucumber, Vitest (2026-12-20)

המטרה: להחזיק שלוש סביבות עצמאיות שמריצות את אותן בדיקות, כדי להשוות ביניהן. Mocha לא הוחלף ולא שונה (`tests/e2e`, `config/perfecto`, `@wdio/mocha-framework` נשארו).

### מה נוסף

- **חבילות:** `@wdio/cucumber-framework@10.2.0`, `@wdio/vitest-framework@10.2.0`, `vitest@5.1.2` (ה-peer dependency של `@wdio/vitest-framework` הוא `vitest ^5.0.2`, כלומר התקשורת של WebdriverIO 10.2 עם Vitest 5 נתמכת רשמית). הותקנו עם `--ignore-scripts`.
- **`tests-cucumber/`:** לכל פלטפורמה `features/*.feature` ו-`steps/*.steps.ts`. תרחיש ה-Android: session פתוח, הדפסת capabilities (הטוקן מוסווה), החבילה שבחזית היא Settings, צילום מסך, לחיצת HOME. תרחיש ה-iOS: session, capabilities, page source לא ריק, צילום מסך.
- **`tests-vitest/`:** `android/perfecto.smoke.spec.ts` ו-`ios/perfecto.ios.smoke.spec.ts`, עם אותה לוגיקה בדיוק כמו ב-Mocha (timeout של 3 דקות לטסט, כמו ב-Mocha).
- **`config/cucumber/` ו-`config/vitest/`:** שלושה קבצים בכל תיקייה (Android אמיתי, Android וירטואלי, iOS). כל קובץ מייבא את ה-config המתאים של Mocha ומחליף רק `framework`, `specs` (ו-`cucumberOpts`). אין שכפול של חיבור, capabilities או טוקן.
- **`package.json`:** שישה סקריפטים חדשים (`android.cucumber`, `android.virtual.cucumber`, `ios.cucumber`, `android.vitest`, `android.virtual.vitest`, `ios.vitest`). `lint` ו-`lint:fix` כוללים את שתי התיקיות החדשות.
- **`tsconfig.json`:** נוספו הטיפוסים `@wdio/cucumber-framework` ו-`@wdio/vitest-framework`, והתיקיות החדשות ל-`include`. זה הקובץ היחיד המשותף שהשתנה.
- `README.md` ו-`ARCHITECTURE.md` עודכנו.

### אימות מול Perfecto (הרצה אמיתית, כל אחת פעם אחת)

כל תשע ההרצות עברו (exit 0). `npm run lint` נקי (Biome ו-`tsc`).

| מכשיר | Mocha | Cucumber | Vitest |
|---|---|---|---|
| Android אמיתי | עבר, 31s | עבר, 34s (5 צעדים) | עבר, 32s |
| Android וירטואלי (Pixel 10, Android 17) | עבר, 52s | עבר, 53s (5 צעדים) | עבר, 54s |
| iOS אמיתי | עבר, 20s | עבר, 21s (4 צעדים) | עבר, 21s |

הזמנים הם `Spec Files ... in` (כולל פתיחת ה-session). זו הרצה בודדת לכל שילוב, ולכן ההבדלים בין הסביבות (שניות בודדות) הם בתוך הרעש ואין מהם מסקנה על ביצועים. זמן הטסט שמדווח לבד לא ניתן להשוואה: ב-Vitest ה-session נפתח ב-`beforeAll` ולכן לא נכלל בו (6.2s ב-Android מול 18s ב-Mocha), בעוד שהזמן הכולל כמעט זהה.

### ממצאים

1. **`@wdio/vitest-framework` עובד מול Perfecto** על שלושת סוגי המכשירים, בלי שינוי ב-capabilities. `driver`, `expect` ו-`$` הם globals, ו-`describe`/`test` מיובאים מ-`vitest`.
2. **ה-`spec` reporter לא בשימוש ב-Vitest.** WebdriverIO מדפיס אזהרה (`The spec reporter(s) are not used with the Vitest framework; Vitest prints the console output`), ו-Vitest מדפיס את התוצאות שלו (`Test Files 1 passed`).
3. **Cucumber מדווח ברמת צעד** (5 או 4 צעדים לתרחיש), Mocha ו-Vitest ברמת טסט אחד. בכל הסביבות הפעולות על המכשיר זהות. כדי לשמור על זהות, צעד הבדיקה "המכשיר עזב את Settings" לא נוסף בנפרד: `pressHome` כבר ממתין לכך וזורק שגיאה אם לא קרה.
4. **כל קובץ spec מקבל session משלו** (ב-Vitest, לפי התיעוד, וב-Cucumber/Mocha לפי WebdriverIO). לא נבדקה הרצה מקבילית.
5. **הטוקן לא הודפס:** חיפשתי `securityToken` עם ערך גלוי בלוגי כל תשע ההרצות ולא נמצא.
6. **הלוגיקה של `foregroundPackage` ו-`pressHome` משוכפלת בכוונה** בשלוש הסביבות, כדי שכל סביבה תישאר עצמאית. המחיר: שינוי בה דורש עדכון בשלושה מקומות.
7. **ה-`mochaOpts` מ-`wdio.shared.conf.ts` עובר גם ל-configs של Cucumber ו-Vitest** (בירושה). הוא לא בשימוש שם, ולא גרם לתקלה.

### ספקות

- **`npm audit`:** אחרי ההתקנה יש 22 חולשות בינוניות (לפני: 18). לא הרצתי `npm audit fix` ולא בדקתי איזו מהן נוספה בגלל החבילות החדשות.
- **לא נבדקה הרצה מקבילית** (כמה מכשירים או `test.concurrent` ב-Vitest). `parallelMode` של Vitest דורש WebDriver BiDi, שלא רלוונטי ל-Appium.
- **לא נבדק `npm ci` רגיל, ללא `--ignore-scripts`** (כמו בסעיף 5).
- **לא בדקתי את הדוח בתוך Perfecto** עבור הסביבות החדשות.

## 7. בדיקות ייצוב: npm audit, npm ci, דוחות Perfecto (2026-12-20)

שלוש בדיקות שנשארו פתוחות בסעיף 6. **לא שונה שום קוד של הפרויקט, לא עודכנה אף חבילה ולא הורץ `npm audit fix`.** Mocha, ה-capabilities, ה-credentials ומבנה שלוש הסביבות לא שונו. את הבדיקות שדרשו קבצים נוספים (npm ci, טסטים שנכשלים בכוונה) עשיתי בעותק ב-`/tmp`, והוא נמחק בסוף.

הדוחות הגולמיים נשמרו ב-`.tmp/stabilization/` (תיקייה ב-`.gitignore`): `audit-current.json`, `audit-before-reconstructed.json`, `perfecto-test-executions.json`, `perfecto-summary.json`, `ci-runs-summary.txt`, `fail-runs-summary.txt` ושלושת סקריפטי השאילתה ל-Perfecto.

### 7.1 npm audit

**שחזור מצב "לפני":** העתקתי את `package.json` ו-`package-lock.json` לתיקייה זמנית, והסרתי מהם בלבד (`npm uninstall --package-lock-only`) את `@wdio/cucumber-framework`, `@wdio/vitest-framework` ו-`vitest`. התוצאה היא בדיוק **18 חולשות בינוניות**, כמו שדווח בסעיף 4, אז השחזור מתאים. הוא נעשה מול מסד החולשות של היום, ולכן הוא מראה מה השתנה בגלל החבילות החדשות ולא מה היה ב-17.12.

| | לפני (משוחזר) | אחרי (נוכחי) |
|---|---|---|
| קריטיות / גבוהות | 0 / 0 | 0 / 0 |
| בינוניות | 18 | 22 |
| חבילות בעץ | 440 | 485 |

**4 ערכים חדשים, ואף ערך לא נעלם.** רק אחד מהם הוא חולשה חדשה בפועל:

| חבילה | חומרה | גרסה פגיעה (מותקנת) | ישירה / עקיפה | תיקון |
|---|---|---|---|---|
| `semver` (הועתק מקומי ב-`@cucumber/cucumber/node_modules`) | בינונית | `7.0.0 - 7.8.5` (מותקנת 7.8.5). ReDoS בפירוק טווחים, [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | עקיפה | גרסה 7.8.6 קיימת. `@cucumber/cucumber@13.3.0` (האחרונה) נועל `semver` בדיוק על `7.8.5`, ולכן אין תיקון בלי גרסה חדשה שלו או `overrides`. `npm audit` מציע רק לרדת ל-`@wdio/cucumber-framework@7.18.0` (major) |
| `@cucumber/cucumber` | בינונית | `>=8.0.0-rc.1` (מותקנת 13.3.0) | עקיפה | תלוי בתיקון של `semver` |
| `@wdio/cucumber-framework` | בינונית | `>=7.19.0` (מותקנת 10.2.0) | ישירה | תלויה ב-`@cucumber/cucumber` (אותו תיקון) |
| `@wdio/vitest-framework` | בינונית | `*` (מותקנת 10.2.0) | ישירה | **אין**. היא מסומנת רק כי היא תלויה ב-`webdriverio`, `@wdio/globals`, `@wdio/runner` ו-`expect-webdriverio`, שכבר היו פגיעות ב-18 הקיימות. לא נוסף לה advisory משלה |

**18 החולשות הקיימות (ללא שינוי):** כולן בעץ של WebdriverIO עצמו. רק ל-4 מהן יש advisory משלהן: `css-what` (3 advisories), `glob` (2), `minimatch` (2) ו-`semver` החדשה. השאר מסומנות רק בגלל שהן תלויות באחת מהן.

| חבילה | ישירה / עקיפה | מותקנת | תיקון לפי `npm audit` |
|---|---|---|---|
| `@wdio/cli`, `@wdio/globals`, `@wdio/local-runner`, `@wdio/mocha-framework` | ישירות | 10.2.0 | רק ירידה ל-major (`@wdio/local-runner@9.15.0`, `@wdio/mocha-framework@9.33.1`) |
| `@wdio/runner`, `@wdio/session`, `@wdio/snapshot`, `webdriverio`, `expect-webdriverio` | עקיפות | 10.2.0 / 8.1.0 | רק ירידה ל-major |
| `archiver` (8.0.0), `readdir-glob` (3.0.0), `cheerio` (1.2.0), `cheerio-select` (2.1.0), `css-select` (5.2.2), `css-what` (6.2.2), `mocha` (12.0.3), `minimatch` (10.2.6, שלוש עותקים) | עקיפות | כמצוין | רק ירידה ל-major |
| `glob` | עקיפה | 13.0.7 (פגיעה עד 14.0.5) | **`fix: yes`**, כלומר עדכון ללא major. לא בוצע |

**הערכה:**
- כל החולשות בכלי פיתוח והרצה בלבד. הטסטים לא נטענים בשרת ולא מקבלים קלט מהרשת. ReDoS ב-`semver` רלוונטי רק אם מישהו מזין טווחי גרסאות זדוניים.
- ה-"תיקונים" ש-`npm audit` מציע ירידה ל-WebdriverIO 9 או ל-`@wdio/cucumber-framework` 7, והם מתנגשים עם הדרישה ל-WDIO 10.2 ול-Vitest 5. לכן הם לא מתאימים.

### 7.2 `npm ci` רגיל (בלי `--ignore-scripts`)

בוצע בעותק ב-`/tmp/appium-ci-copy`, עם `package.json` ו-`package-lock.json` זהים לחלוטין (`cmp`), על Node 24.24.0 ו-npm 11.21.3.

- **`npm ci` הצליח** (485 חבילות, כ-4 שניות). הבעיה הישנה עם `appium-ios-tuntap` לא מופיעה, כי `appium` כבר לא בעץ.
- **`npm run lint` עבר** (Biome על 18 קבצים, ו-`tsc --noEmit` נקי).
- **ממצא:** ב-npm 11.21.3 סקריפטי ההתקנה של 3 חבילות **לא הורצו**, כי הן לא מאושרות ב-`allowScripts`: `edgedriver@8.0.0`, `geckodriver@8.0.0` (מורידים דרייברים של דפדפנים) ו-`esbuild@0.28.2`. npm מזהיר על כך. הכל עובד בלעדיהם: `esbuild` נטען (0.28.2) והטסטים רצים. החבילות האלה לא נחוצות להרצה מול Perfecto, ולכן לא אישרתי ולא דחיתי אותן (`npm install-scripts approve/deny` היה משנה את הפרויקט).
- **9 בדיקות Perfecto מהעותק הנקי, כולן עברו (exit 0):**

| מכשיר | Mocha | Cucumber | Vitest |
|---|---|---|---|
| Android אמיתי | עבר, 33s | עבר, 32s | עבר, 31s |
| Android וירטואלי | עבר, 52s | עבר, 52s | עבר, 54s |
| iOS אמיתי | עבר, 22s | עבר, 21s | עבר, 20s |

### 7.3 דוחות ב-Perfecto

**איך נבדק:** אין לי גישה לממשק הדפדפן של הפורטל (התחברות), ולכן בדקתי דרך **Reporting REST API של Perfecto** (`/export/api/v1/test-executions`, עם אותו הטוקן מ-`.env`, בקריאה בלבד). הוא מחזיר את אותם נתונים שהפורטל מציג, אבל **לא ראיתי את מסכי הפורטל בעיניים**. לכל רשומה יש `reportURL` לפתיחה ידנית (בקובץ `perfecto-summary.json`).

| שאלה | תשובה (זהה ב-Mocha, Cucumber ו-Vitest) |
|---|---|
| האם נוצרת רשומת הרצה? | **כן.** כל תשע ההרצות נמצאו לפי `externalId` שווה ל-`sessionId` |
| האם מופיעים שם הטסט והסטטוס? | **לא.** השם תמיד `RemoteWebDriver` (לא שם ה-feature, ה-scenario או ה-test), והסטטוס תמיד `UNKNOWN` |
| האם מופיעים פרטי המכשיר? | **כן.** יצרן, דגם, מערכת הפעלה וגרסה, `deviceId`, רזולוציה, מיקום ו-capabilities (`appium:*`). לדוגמה: Google Pixel 10 Android 16, iPhone 17 Pro iOS 26.5.2, ואמולטור Pixel 10 Android 17 |
| האם צילום המסך נשמר? | **כן, ברמת הפקודה.** פקודת `screenshot` רשומה עם צילום אחד בכל הרצה. אין צילומי מסך נפרדים ב-`artifacts` |
| האם הלוגים זמינים? | **חלקית.** יש רשימת פקודות WebDriver מלאה (שם, סטטוס, זמן) ווידאו MP4 בכל הרצה. **Device logs** (`DEVICE_LOGS`) יש רק במכשירים הווירטואליים (2 קבצים), לא במכשירים האמיתיים. לא נבדק לוג ה-Appium/הקונסול של הטסט |
| האם כישלון בטסט מדווח כ-Failed? | **לא.** ראו למטה |

**בדיקת כישלון:** בעותק הזמני יצרתי טסט שפותח session, מושך page source ואז נכשל בכוונה (`expect(1).toBe(2)`), בכל אחת משלוש הסביבות, על ה-iOS. לוקלית כולן דווחו נכון: `FAILED`, ו-exit code 1 (ב-Cucumber: 2 צעדים עברו, 1 נכשל). **ב-Perfecto שלושתן קיבלו `UNKNOWN`**, בדיוק כמו ההרצות שעברו, בלי סיבת כישלון, והפקודות כולן `SUCCESS`. כלומר Perfecto רואה רק את סשן ה-WebDriver, ואין לו מידע על תוצאת הטסט.

**ההבדל בין הדוח המקומי לדוח של Perfecto:**
- **מקומי (Vitest / Cucumber / Mocha):** שמות טסטים, צעדים, `✓`/`✖`, הודעות שגיאה, סיכום ו-exit code. זה המקור היחיד לתוצאת עבר/נכשל כרגע. ב-Vitest ה-`spec` reporter לא בשימוש וההדפסה היא של Vitest עצמו.
- **Perfecto:** רשומת סשן עם מכשיר, וידאו, פקודות וצילומי מסך, בלי שם טסט ובלי סטטוס. הוא לא מבחין בין הרצה שעברה לכזו שנכשלה, ולכן אי אפשר להסתמך עליו לתוצאות.
- הבעיה אינה ספציפית ל-Cucumber או ל-Vitest. היא קיימת גם ב-Mocha, כי אף אחת מהסביבות לא שולחת ל-Perfecto שם או תוצאה. כנראה שזה דורש SDK הדיווח של Perfecto (Reportium), אבל **לא בדקתי** את זה, ולא שיניתי קוד.

### 7.4 סיכום

**עבר:**
- `npm ci` רגיל (בלי `--ignore-scripts`) ו-`npm run lint` עברו בעותק נקי.
- תשע בדיקות Perfecto עברו אחרי ההתקנה הנקייה.
- שחזור ה-18 חולשות הצליח (בדיוק 18), ו-22 המצבים הנוכחיים הוסברו.
- ב-Perfecto נוצרת רשומה לכל הרצה, עם פרטי מכשיר, וידאו, פקודות וצילום מסך.
- כישלון בטסט מדווח נכון **מקומית** בשלוש הסביבות.

**נכשל:**
- שם הטסט והסטטוס לא מדווחים ל-Perfecto: שם `RemoteWebDriver`, סטטוס `UNKNOWN`.
- כישלון בטסט **לא** מדווח כ-Failed ב-Perfecto, באף אחת משלוש הסביבות.

**דורש תיקון:** כלום בקוד הקיים. הבעיה היחידה ב-7.3 היא של דיווח, והיא תלויה בהחלטה שלמטה.

**דורש החלטה שלך:**
1. **דיווח ל-Perfecto.** האם להוסיף שליחת שם טסט ותוצאה (Reportium או דומה) לשלוש הסביבות? בלי זה אי אפשר להשתמש בפורטל כדי לדעת אם הרצה עברה.
2. **חולשת `semver` ב-Cucumber.** אפשרויות: להשאיר ולקבל את הסיכון (כלי פיתוח בלבד), להוסיף `overrides` ל-`semver@7.8.6`, או לחכות לגרסה חדשה של `@cucumber/cucumber`.
3. **`glob`.** יש עדכון בלי major. האם לבצע אותו?
4. **סקריפטי התקנה** של `edgedriver`, `geckodriver`, `esbuild`: לאשר, לדחות או להשאיר כמו שהם. כרגע לא רצים והכל עובד.
5. **ה-18 הקיימות:** התיקון היחיד שמוצע הוא ירידה ל-WebdriverIO 9, ולכן ההמלצה להשאיר.
6. **בדיקה ידנית של הפורטל.** האם לפתוח בעצמך שתיים-שלוש מהרשומות דרך `reportURL` ולוודא שמה שהממשק מציג תואם לנתוני ה-API (במיוחד הלוגים).

הערה: הרצתי בטעות שלוש הרצות iOS נוספות לפני שתיקנתי את הפקודה, והן הריצו את הטסטים הרגילים (עברו). הן מופיעות ב-Perfecto כרשומות נוספות, בלי השפעה.
