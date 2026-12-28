// Reporting must never fail a test, so every Smart Reporting call is wrapped.
const report = async (label: string, command: string, params: Record<string, unknown>) => {
    try {
        await driver.execute(command, params);
    } catch (error) {
        console.warn(`[PERFECTO-REPORT] ${label} failed: ${String(error).slice(0, 150)}`);
    }
};

type TestStart = { name: string; tags: string[]; customFields: Record<string, string> };

// Command names and parameters follow Perfecto's own reporting SDK (perfecto-reporting).
export const reportTestStart = ({ name, tags, customFields }: TestStart) =>
    report('test start', 'mobile:test:start', {
        name,
        tags,
        customFields: Object.entries(customFields).map(([key, value]) => `${key}=${value}`),
        jobName: process.env.JOB_NAME ?? 'discount-mobile-qa',
        ...(process.env.JOB_NUMBER ? { jobNumber: Number(process.env.JOB_NUMBER) } : {}),
        projectName: process.env.PROJECT_NAME ?? 'Discount Mobile QA',
        ...(process.env.PROJECT_VERSION ? { projectVersion: process.env.PROJECT_VERSION } : {}),
    });

export const reportStepStart = (name: string) => report('step start', 'mobile:step:start', { name });

export const reportStepEnd = (message: string) => report('step end', 'mobile:step:end', { message });

export const reportTestEnd = (passed: boolean, failureMessage?: string) =>
    report('test end', 'mobile:test:end', {
        success: passed,
        ...(passed ? {} : { failureDescription: failureMessage ?? 'Test failed' }),
    });
