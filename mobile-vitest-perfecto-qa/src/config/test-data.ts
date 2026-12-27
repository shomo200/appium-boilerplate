import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface TestUser {
  email: string;
  password: string;
  tenant?: string;
}

type UserMap = Record<string, TestUser>;

function loadUserMap(): UserMap {
  if (process.env.TEST_USERS_JSON) {
    return JSON.parse(process.env.TEST_USERS_JSON) as UserMap;
  }

  const localPath = resolve(process.cwd(), 'src/config/test-users.json');
  if (existsSync(localPath)) {
    return JSON.parse(readFileSync(localPath, 'utf-8')) as UserMap;
  }

  return {};
}

export function getTestUserForDevice(deviceKey: string): TestUser {
  const userMap = loadUserMap();

  if (userMap[deviceKey]) {
    return userMap[deviceKey];
  }

  if (userMap.default) {
    return userMap.default;
  }

  return {
    email: process.env.TEST_USER_EMAIL ?? 'qa@example.com',
    password: process.env.TEST_USER_PASSWORD ?? 'Password123!',
  };
}
