import { describe, test } from 'vitest';

describe('Perfecto cloud, iOS connection smoke test,', () => {
    test('should open a session on the real iOS device and interact with it', { timeout: 3 * 60 * 1000 }, async () => {
        expect(driver.sessionId).toBeTruthy();
        console.log(`[PERFECTO] sessionId: ${driver.sessionId}`);
        console.log(
            `[PERFECTO] capabilities: ${JSON.stringify(driver.capabilities, (key, value) => (key === 'securityToken' ? '***' : value))}`,
        );

        const pageSource = await driver.getPageSource();
        expect(pageSource.length).toBeGreaterThan(0);

        await driver.takeScreenshot();
    });
});
