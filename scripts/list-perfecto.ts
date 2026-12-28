import { existsSync } from 'node:fs';

// Usage: npm run apps
// Lists the apps in the Perfecto repository, with the locator to put in PERFECTO_APP.
if (existsSync('.env')) {
    process.loadEnvFile('.env');
}

const cloud = process.env.PERFECTO_CLOUD || 'discountqa';
const token = process.env.PERFECTO_TOKEN;

if (!token) {
    throw new Error('PERFECTO_TOKEN is not set.');
}

type Artifact = {
    artifactLocator: string;
    artifactMetadata: {
        artifactName: string;
        artifactType: string;
        information?: { key?: string; value?: string }[];
        tags?: string[];
    };
    usageMetadata?: { lastUpdateTime?: number };
};

const response = await fetch(`https://${cloud}.app.perfectomobile.com/repository/api/v1/artifacts`, {
    headers: { 'Perfecto-Authorization': token },
});

if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText}): ${await response.text()}`);
}

const { artifacts } = (await response.json()) as { artifacts: Artifact[] };
const current = process.env.PERFECTO_APP || 'PUBLIC:android.apk';

for (const { artifactLocator, artifactMetadata, usageMetadata } of artifacts) {
    const updated = usageMetadata?.lastUpdateTime ? new Date(usageMetadata.lastUpdateTime).toISOString() : '-';
    const info = (artifactMetadata.information ?? []).map(({ key, value }) => `${key}=${value}`).join(' ');
    const mark = artifactLocator.toLowerCase() === current.toLowerCase() ? '*' : ' ';
    console.log(`${mark} ${artifactLocator}  ${artifactMetadata.artifactType}  ${updated}  ${info}`);
}

console.log(`\n* = used by the tests (PERFECTO_APP). ${artifacts.length} artifact(s).`);
