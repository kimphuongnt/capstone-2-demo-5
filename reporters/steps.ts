import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class StepReporter implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    const blocked = result.annotations.find(item => item.type === 'Blocked');
    const skipped = blocked ? 'BLOCKED' : 'SKIP';
    for (const step of result.steps.filter(item => item.category === 'test.step')) {
      const label = !step.error ? 'OK' : result.status === 'skipped' ? skipped : 'FAIL';
      console.log(`[${label}] ${test.title} | ${step.title} (${step.duration} ms)`);
    }
    if (result.status === 'skipped') {
      const reason = blocked ?? result.annotations.find(item => item.type === 'skip');
      console.log(`[${skipped}] ${test.title} | ${reason?.description ?? 'Bỏ qua'}`);
    }
  }
}
