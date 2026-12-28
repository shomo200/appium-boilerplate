# Appium Boilerplate: Perfecto

WebdriverIO tests (TypeScript) that run on real and virtual Android and iOS devices in the
[Perfecto](https://www.perfecto.io/) cloud, in two independent test environments: Cucumber and Vitest.
The project started as a fork of
[webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate) (MIT) and keeps only the Perfecto parts.

## Requirements

- Node.js `>=24.22.1` (see `.nvmrc`)
- A Perfecto security token

## Setup

```bash
nvm use        # or any other way to get Node 24
npm ci
```

Create a `.env` file in the project root (it is in `.gitignore`):

```
PERFECTO_CLOUD=discountqa
PERFECTO_TOKEN=<your security token>
PERFECTO_DEVICE_ID=<Android device id, optional>
PERFECTO_IOS_DEVICE_ID=<iOS device id, optional>
```

## Commands

| Command | What it does |
|---|---|
| `npm run android.cucumber` | Smoke test as Cucumber (Gherkin), real Android device |
| `npm run android.virtual.cucumber` | Same, virtual Android device |
| `npm run ios.cucumber` | Same, real iOS device |
| `npm run android.vitest` | Same smoke test with Vitest 5, real Android device |
| `npm run android.virtual.vitest` | Same, virtual Android device |
| `npm run ios.vitest` | Same, real iOS device |
| `npm test` | **Default run.** Discount app tests (Vitest) on every enabled device in `config/devices/devices.json` |
| `npm run test:real` / `npm run test:virtual` | Same, only the real or only the virtual Android device |
| `npm run apps` | List the apps in the Perfecto repository and their locators |
| `npm run upload -- <file.apk or .ipa> [PUBLIC:locator]` | Upload a new app build to the Perfecto repository (replaces the existing artifact) |
| `npm run report:allure` | Build and open the Allure report of the last run (history in `reports/allure-history.jsonl`) |
| `npm run typecheck` | TypeScript type-check |
| `npm run lint` | Biome (lint and format check) and the type-check |
| `npm run lint:fix` | Biome with automatic fixes |

Each smoke test opens a session, reads the page source, takes a screenshot and, on Android, presses HOME.
The results are printed by the `spec` reporter. The detailed run report is in Perfecto.

## Test environments

The two environments run the same smoke tests with the same actions.

| Environment | Framework package | Tests | Configs |
|---|---|---|---|
| Cucumber | `@wdio/cucumber-framework` | `tests-cucumber/` (`features/` and `steps/` per platform) | `config/cucumber/` |
| Vitest | `@wdio/vitest-framework` + `vitest` 5 | `tests-vitest/` | `config/vitest/` |

The Cucumber and Vitest smoke configs import the matching config from `config/perfecto/` and override only `framework` and `specs` (and
`cucumberOpts`). Hub connection, capabilities and the token are defined once, in `config/perfecto/`.

Vitest notes: import `describe` and `test` from `vitest`, never `expect` (it is the global `expect-webdriverio`). The
`spec` reporter is not used with Vitest, which prints its own output.

## Layout

```
config/devices/                   device matrix (devices.json) and the capabilities built from it
config/test-users.ts              test user per device key (copy test-users.example.json to test-users.json)
scripts/upload-perfecto.ts        app upload to the Perfecto repository
tests-vitest/support/             base page, step wrapper, Perfecto Smart Reporting, per-test setup
tests-vitest/android/app/         Discount app tests: pages/, steps/ and the specs
config/wdio.shared.conf.ts        shared WebdriverIO settings
config/perfecto/                  Perfecto hub connection and device capabilities
config/cucumber/                  Cucumber configs (Android, Android virtual, iOS)
config/vitest/                    Vitest configs (Android, Android virtual, iOS)
tests-cucumber/{android,ios}/     Cucumber: features and step definitions
tests-vitest/{android,ios}/       Vitest: specs
```

More details in [ARCHITECTURE.md](ARCHITECTURE.md). The upgrade history and open questions are in
[UPGRADE_NODE24_TS7.md](UPGRADE_NODE24_TS7.md).

## Discount app tests (Vitest)

- **Device matrix:** `config/devices/devices.json` lists the devices. `npm test` runs all `enabled` ones, one capability
  each, in parallel. `DEVICE_TAG=smoke` filters by tag, `TARGET_DEVICES=a,b` picks keys (also disabled ones).
- **Session per test:** every test except the first runs in a fresh session. `SESSION_PER_TEST=false` turns it off.
- **Reports:** every test and step goes to the Perfecto Smart Report (`mobile:test:*` and `mobile:step:*` commands) and to
  Allure (`reports/allure-results`, a failed step gets a screenshot).
- **Test users:** `config/test-users.json` (ignored by git) maps a device key to a user. `TEST_USERS_JSON` does the same
  for CI. Without a mapping an invalid placeholder user is used.
- **App under test:** `PERFECTO_APP` (default `PUBLIC:android.apk`; `npm run apps` lists what is in the repository).

## Notes

- WebdriverIO 10 sends `driver.getCurrentPackage()` and `driver.pressKeyCode()` as `mobile: ...` commands, which Perfecto
  does not implement. Use the page source and `mobile:presskey` instead (see the Android smoke test).
- Never print the capabilities as they are: they contain the security token.

## License

MIT, see [LICENSE](LICENSE).
