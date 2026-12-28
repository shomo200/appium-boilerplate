import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

// Usage: npm run upload -- <path to .apk/.ipa> [PUBLIC:locator]
// Without a locator it uses PERFECTO_APP, or PUBLIC:android.apk / PUBLIC:app.ipa. An existing artifact with that locator is replaced.
if (existsSync('.env')) {
    process.loadEnvFile('.env');
}

const [filePath, locatorArg] = process.argv.slice(2);
const cloud = process.env.PERFECTO_CLOUD || 'discountqa';
const token = process.env.PERFECTO_TOKEN;

if (!filePath || !existsSync(filePath)) {
    throw new Error('Usage: npm run upload -- <path to .apk/.ipa> [PUBLIC:locator]');
}
if (!token) {
    throw new Error('PERFECTO_TOKEN is not set.');
}

const isIos = extname(filePath).toLowerCase() === '.ipa';
const artifactLocator = locatorArg || process.env.PERFECTO_APP || (isIos ? 'PUBLIC:app.ipa' : 'PUBLIC:android.apk');

const form = new FormData();
form.append('inputStream', new Blob([await readFile(filePath)]), basename(filePath));
form.append(
    'requestPart',
    new Blob(
        [
            JSON.stringify({
                artifactLocator,
                artifactType: isIos ? 'IOS' : 'ANDROID',
                artifactName: basename(filePath),
                override: true,
                tags: [process.env.CI_BUILD_ID ?? 'local'],
            }),
        ],
        { type: 'application/json' },
    ),
);

console.log(`Uploading ${filePath} to ${artifactLocator} ...`);

const response = await fetch(`https://${cloud}.app.perfectomobile.com/repository/api/v1/artifacts`, {
    method: 'POST',
    headers: { 'Perfecto-Authorization': token },
    body: form,
});

if (!response.ok) {
    throw new Error(`Upload failed (${response.status} ${response.statusText}): ${await response.text()}`);
}

console.log(`Uploaded: ${artifactLocator}`);
