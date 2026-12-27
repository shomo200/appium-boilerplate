import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

interface UploadOptions {
  filePath: string;
  artifactLocator: string;
  tags?: string[];
}

export async function uploadToPerfectoRepository({
  filePath,
  artifactLocator,
  tags = [],
}: UploadOptions): Promise<string> {
  const cloudName = process.env.PERFECTO_CLOUD_NAME;
  const securityToken = process.env.PERFECTO_SECURITY_TOKEN;

  if (!cloudName || !securityToken) {
    throw new Error('Missing PERFECTO_CLOUD_NAME or PERFECTO_SECURITY_TOKEN');
  }

  const ext = extname(filePath).toLowerCase();
  const artifactType = ext === '.ipa' ? 'IOS' : 'ANDROID';

  const fileBuffer = await readFile(filePath);
  const fileBlob = new Blob([fileBuffer], { type: 'application/octet-stream' });

  const requestMetadata = {
    artifactLocator,
    artifactType,
    artifactName: basename(filePath),
    override: true,
    tags,
  };

  const metadataBlob = new Blob([JSON.stringify(requestMetadata)], {
    type: 'application/json',
  });

  const form = new FormData();
  form.append('inputStream', fileBlob, basename(filePath));
  form.append('requestPart', metadataBlob);

  const endpoint = `https://${cloudName}.app.perfectomobile.com/repository/api/v1/artifacts`;

  console.info(`Uploading ${filePath} -> ${artifactLocator}...`);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Perfecto-Authorization': securityToken,
    },
    body: form,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Perfecto repository upload failed (${response.status} ${response.statusText}): ${errorBody}`
    );
  }

  console.info(`✔ Uploaded successfully: ${artifactLocator}`);
  return artifactLocator;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , filePath, artifactLocator] = process.argv;

  if (!filePath || !artifactLocator) {
    console.error('Usage: npx tsx scripts/upload-perfecto.ts <local-file-path> <PUBLIC:key>');
    process.exit(1);
  }

  await uploadToPerfectoRepository({
    filePath,
    artifactLocator,
    tags: [process.env.CI_BUILD_ID ?? 'local'],
  });
}
