import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface TestUser {
    id: string;
    password: string;
    code: string;
}

type UserMap = Record<string, TestUser>;

// Used when no real user is mapped. The values are invalid on purpose.
const PLACEHOLDER_USER: TestUser = { id: '123456789', password: 'Aa123456', code: '0000' };

const loadUserMap = (): UserMap => {
    if (process.env.TEST_USERS_JSON) {
        return JSON.parse(process.env.TEST_USERS_JSON) as UserMap;
    }
    const file = resolve(import.meta.dirname, 'test-users.json');
    return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf-8')) as UserMap) : {};
};

// Each device key gets its own user so parallel runs do not log in with the same account.
export const getTestUser = (deviceKey: string): TestUser => {
    const users = loadUserMap();
    const user = users[deviceKey] ?? users.default;
    if (!user) {
        console.warn(`[TEST-USERS] No user mapped for "${deviceKey}", using the invalid placeholder user.`);
    }
    return user ?? PLACEHOLDER_USER;
};
