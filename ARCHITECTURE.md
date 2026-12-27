# ארכיטקטורת הפרויקט

פרויקט אוטומציה למובייל שמריץ טסטים על מכשירים אמיתיים ווירטואליים (Android ו-iOS) בענן Perfecto. מבוסס WebdriverIO 10 ו-TypeScript 7, ורץ על Node 24. יש שלוש סביבות בדיקה עצמאיות שמריצות את אותן בדיקות: Mocha (המקורית, נשמרת כבסיס השוואה), Cucumber ו-Vitest 5.

## זרימה כללית

```
npm run <script>  ->  config/perfecto/*.conf.ts  ->  WebdriverIO  ->  Perfecto Hub  ->  מכשיר
                              |
                      (capabilities + specs)  ->  tests/e2e/**/*.spec.ts
```

1. סקריפט ב-`package.json` בוחר קובץ הגדרות.
2. הקובץ יורש מ-`config/perfecto/wdio.shared.perfecto.conf.ts`, שיורש מ-`config/wdio.shared.conf.ts`. קובצי Cucumber ו-Vitest מייבאים את קובץ ה-Mocha של אותו מכשיר ומחליפים רק `framework` ו-`specs` (ב-Cucumber גם `cucumberOpts`), כך שהחיבור, ה-capabilities והטוקן מוגדרים פעם אחת.
3. WebdriverIO פותח session מול ה-Hub של Perfecto.
4. הטסט רץ על המכשיר. התוצאות מודפסות ב-`spec reporter`, והדוח המפורט נמצא ב-Perfecto.

## מבנה תיקיות

| נתיב | אחריות |
|---|---|
| `config/wdio.shared.conf.ts` | הגדרות בסיס: Mocha, timeouts, reporter, רמת לוג |
| `config/perfecto/wdio.shared.perfecto.conf.ts` | חיבור ל-Hub, טעינת `.env`, בדיקה ש-`PERFECTO_TOKEN` קיים |
| `config/perfecto/wdio.android.perfecto.conf.ts` | מכשיר Android אמיתי |
| `config/perfecto/wdio.android.virtual.perfecto.conf.ts` | מכשיר Android וירטואלי (Pixel 10, Android 17) |
| `config/perfecto/wdio.ios.perfecto.conf.ts` | מכשיר iOS אמיתי |
| `config/perfecto/perfecto-capabilities.d.ts` | טיפוסים ל-capabilities של Perfecto (`perfecto:options` ועוד) |
| `config/cucumber/wdio.{android,android.virtual,ios}.cucumber.conf.ts` | הגדרות Cucumber לשלושת המכשירים |
| `config/vitest/wdio.{android,android.virtual,ios}.vitest.conf.ts` | הגדרות Vitest לשלושת המכשירים |
| `tests/e2e/perfecto/` | Mocha: בדיקת חיבור ל-Android |
| `tests/e2e/perfecto-ios/` | Mocha: בדיקת חיבור ל-iOS |
| `tests-cucumber/{android,ios}/features/` | קבצי `.feature` (Gherkin) |
| `tests-cucumber/{android,ios}/steps/` | הגדרות הצעדים. כל פלטפורמה נטענת בנפרד, כדי שצעדים עם אותו טקסט לא יתנגשו |
| `tests-vitest/{android,ios}/` | בדיקות Vitest |
| `biome.json` | הגדרות lint ופורמט |
| `.env` | משתני סביבה, לא נכנס ל-git |

## משתני סביבה (`.env`)

| משתנה | משמעות |
|---|---|
| `PERFECTO_TOKEN` | טוקן אבטחה. חובה, בלעדיו ה-config זורק שגיאה |
| `PERFECTO_CLOUD` | שם הענן (ברירת מחדל `discountqa`) |
| `PERFECTO_DEVICE_ID` | מזהה מכשיר Android אמיתי |
| `PERFECTO_IOS_DEVICE_ID` | מזהה מכשיר iOS אמיתי |

## פקודות

כל הפקודות מורצות מתיקיית הפרויקט.

| פקודה | מה היא עושה |
|---|---|
| `npm run android.perfecto` | בדיקת חיבור על מכשיר Android אמיתי |
| `npm run android.perfecto.virtual` | בדיקת חיבור על מכשיר Android וירטואלי |
| `npm run ios.perfecto` | בדיקת חיבור על מכשיר iOS אמיתי |
| `npm run android.cucumber` / `android.virtual.cucumber` / `ios.cucumber` | אותה בדיקה ב-Cucumber (Android אמיתי, Android וירטואלי, iOS) |
| `npm run android.vitest` / `android.virtual.vitest` / `ios.vitest` | אותה בדיקה ב-Vitest |
| `npm run typecheck` | בדיקת טיפוסים (`tsc --noEmit`) |
| `npm run lint` | Biome (lint ובדיקת פורמט) ובדיקת טיפוסים |
| `npm run lint:fix` | Biome עם תיקון אוטומטי |

## כללי עבודה

- סודות נשמרים רק ב-`.env`. אסור להדפיס את ה-capabilities כמו שהן, הן כוללות את הטוקן.
- ב-WebdriverIO 10 הפקודות `driver.getCurrentPackage()` ו-`driver.pressKeyCode()` נשלחות כ-`mobile: ...`, ו-Perfecto לא מממש אותן. משתמשים ב-page source וב-`mobile:presskey`. במכשיר וירטואלי `mobile:presskey` לא משפיע, ולכן יש fallback ל-`mobile: shell` עם `input keyevent` (ראה את טסט ה-Android).
- מכשיר או סביבה חדשים: קובץ config חדש ב-`config/perfecto/` שיורש מ-`wdio.shared.perfecto.conf.ts`, וסקריפט ב-`package.json`.
- שינוי בבדיקה חייב להיעשות בשלוש הסביבות (Mocha, Cucumber, Vitest), אחרת ההשוואה ביניהן לא הוגנת. הלוגיקה (`foregroundPackage`, `pressHome`) משוכפלת בכוונה בכל סביבה, כדי שכל אחת תישאר עצמאית.
- ב-Vitest מייבאים `describe` ו-`test` מ-`vitest`, אבל לא `expect`: הוא ה-global של `expect-webdriverio`.
