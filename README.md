# Appium Boilerplate: Perfecto

WebdriverIO tests (TypeScript) that run on real and virtual Android and iOS devices in the
[Perfecto](https://www.perfecto.io/) cloud, in three independent test environments: Mocha, Cucumber and Vitest.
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
| `npm run android.perfecto` | Smoke test on a real Android device (`PERFECTO_DEVICE_ID`) |
| `npm run android.perfecto.virtual` | Smoke test on a virtual Android device (Google Pixel 10, Android 17) |
| `npm run ios.perfecto` | Smoke test on a real iOS device (`PERFECTO_IOS_DEVICE_ID`) |
| `npm run android.cucumber` | Same smoke test as Cucumber (Gherkin), real Android device |
| `npm run android.virtual.cucumber` | Same, virtual Android device |
| `npm run ios.cucumber` | Same, real iOS device |
| `npm run android.vitest` | Same smoke test with Vitest 5, real Android device |
| `npm run android.virtual.vitest` | Same, virtual Android device |
| `npm run ios.vitest` | Same, real iOS device |
| `npm run typecheck` | TypeScript type-check |
| `npm run lint` | Biome (lint and format check) and the type-check |
| `npm run lint:fix` | Biome with automatic fixes |

Each smoke test opens a session, reads the page source, takes a screenshot and, on Android, presses HOME.
The results are printed by the `spec` reporter. The detailed run report is in Perfecto.

## Test environments

The three environments run the same smoke tests with the same actions, so they can be compared. Mocha is the original
setup and is kept unchanged as a baseline.

| Environment | Framework package | Tests | Configs |
|---|---|---|---|
| Mocha | `@wdio/mocha-framework` | `tests/e2e/` | `config/perfecto/` |
| Cucumber | `@wdio/cucumber-framework` | `tests-cucumber/` (`features/` and `steps/` per platform) | `config/cucumber/` |
| Vitest | `@wdio/vitest-framework` + `vitest` 5 | `tests-vitest/` | `config/vitest/` |

The Cucumber and Vitest configs import the matching Mocha config and override only `framework` and `specs` (and
`cucumberOpts`). Hub connection, capabilities and the token are defined once, in `config/perfecto/`.

Vitest notes: import `describe` and `test` from `vitest`, never `expect` (it is the global `expect-webdriverio`). The
`spec` reporter is not used with Vitest, which prints its own output.

## Layout

```
config/wdio.shared.conf.ts        shared WebdriverIO settings
config/perfecto/                  Perfecto hub connection, device capabilities, Mocha configs
config/cucumber/                  Cucumber configs (Android, Android virtual, iOS)
config/vitest/                    Vitest configs (Android, Android virtual, iOS)
tests/e2e/perfecto/               Mocha: Android smoke test
tests/e2e/perfecto-ios/           Mocha: iOS smoke test
tests-cucumber/{android,ios}/     Cucumber: features and step definitions
tests-vitest/{android,ios}/       Vitest: specs
```

More details in [ARCHITECTURE.md](ARCHITECTURE.md). The upgrade history and open questions are in
[UPGRADE_NODE24_TS7.md](UPGRADE_NODE24_TS7.md).

## Notes

- WebdriverIO 10 sends `driver.getCurrentPackage()` and `driver.pressKeyCode()` as `mobile: ...` commands, which Perfecto
  does not implement. Use the page source and `mobile:presskey` instead (see the Android smoke test).
- Never print the capabilities as they are: they contain the security token.

## License

MIT, see [LICENSE](LICENSE).
