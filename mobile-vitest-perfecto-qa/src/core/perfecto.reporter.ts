import type { Browser } from 'webdriverio';

export interface PerfectoTestContext {
  name: string;
  tags?: string[];
  jobName?: string;
  jobNumber?: number;
  projectName?: string;
  projectVersion?: string;
  customFields?: { name: string; value: string }[];
}

export class PerfectoReporter {
  constructor(private readonly driver: Browser) {}

  async testStart(ctx: PerfectoTestContext): Promise<void> {
    await this.driver.execute('perfecto:report:testStart', [
      {
        name: ctx.name,
        tags: ctx.tags ?? [],
        jobName: ctx.jobName ?? process.env.JOB_NAME ?? 'vitest-mobile-matrix',
        jobNumber: ctx.jobNumber ?? Number(process.env.JOB_NUMBER ?? 1),
        projectName: ctx.projectName ?? process.env.PROJECT_NAME ?? 'Mobile Black-Box QA',
        projectVersion: ctx.projectVersion ?? process.env.PROJECT_VERSION ?? '1.0.0',
        customFields: ctx.customFields ?? [],
      },
    ]);
  }

  async stepStart(name: string): Promise<void> {
    await this.driver.execute('perfecto:report:stepStart', [{ name }]);
  }

  async stepEnd(message?: string): Promise<void> {
    await this.driver.execute('perfecto:report:stepEnd', [
      message ? { message } : {},
    ]);
  }

  async testEnd(passed: boolean, failureMessage?: string): Promise<void> {
    await this.driver.execute('perfecto:report:testEnd', [
      passed
        ? { success: true }
        : { success: false, failureDescription: failureMessage ?? 'Test failed' },
    ]);
  }

  async getReportUrl(): Promise<string | undefined> {
    try {
      const caps = this.driver.capabilities as Record<string, unknown>;
      return caps['testGridReportUrl'] as string | undefined;
    } catch {
      return undefined;
    }
  }
}
