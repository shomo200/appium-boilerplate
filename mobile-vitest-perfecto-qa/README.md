# Mobile Black-Box QA Framework (Vitest + WebdriverIO + Perfecto)

## Quick Start
1. Install dependencies (Node.js 22+):
   ```bash
   npm install
   ```
2. Export Perfecto credentials:
   ```bash
   export PERFECTO_CLOUD_NAME="your-cloud"
   export PERFECTO_SECURITY_TOKEN="your-token"
   ```
3. (Optional) Copy `src/config/test-users.example.json` to `src/config/test-users.json` to map isolated test accounts per `deviceKey`.
4. Upload binaries & execute the parallel matrix:
   ```bash
   npm run upload:android
   npm run upload:ios
   CLOUD_ANDROID_APP_ID=PUBLIC:apps/app-release.apk \
   CLOUD_IOS_APP_ID=PUBLIC:apps/app-release.ipa \
   CLOUD_MAX_DEVICES=4 \
   npm run test:cloud
   ```
5. View the Allure HTML report locally:
   ```bash
   npm run report:allure
   ```
