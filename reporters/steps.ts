import type { Reporter, TestCase, TestResult, TestStep } from '@playwright/test/reporter';

export default class StepReporter implements Reporter {
  onStepEnd(test: TestCase, _result: TestResult, step: TestStep) {
    if (step.category === 'test.step') {
      console.log(`[${step.error ? 'FAIL' : 'OK'}] ${test.title} | ${step.title} (${step.duration} ms)`);
    }
  }
}
