import { readFileSync } from 'node:fs';

export interface Attachment { name: string; contentType: string; path?: string; }

export interface TestResult {
  retry: number;
  status: 'passed' | 'failed' | 'timedOut' | 'skipped' | 'interrupted';
  duration: number;
  error?: { message?: string };
  attachments: Attachment[];
}

export interface TestEntry {
  projectName: string;
  status: 'expected' | 'unexpected' | 'flaky' | 'skipped';
  results: TestResult[];
}

export interface Spec { title: string; file: string; tests: TestEntry[]; }

export interface Suite { title: string; specs?: Spec[]; suites?: Suite[]; }

export interface Report { suites: Suite[]; }

export function loadReport(path = 'reports/results.json'): Report {
  return JSON.parse(readFileSync(path, 'utf8')) as Report;
}

export interface Attempt {
  retry: number;
  status: TestResult['status'];
  errorMessage?: string;
  tracePath?: string;
  screenshotPath?: string;
}

export interface TestRecord {
  id: string;       // file + title: the same test across repetitions
  title: string;
  file: string;
  status: TestEntry['status'];
  attempts: Attempt[];
}

// error messages contain terminal colour codes; remove them
const stripAnsi = (s?: string) => s?.replace(/\u001b\[[0-9;]*m/g, '');

export function collectTests(report: Report): TestRecord[] {
  const records: TestRecord[] = [];

  const walk = (suite: Suite) => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        records.push({
          id: `${spec.file} › ${spec.title}`,
          title: spec.title,
          file: spec.file,
          status: test.status,
          attempts: test.results.map(r => ({
            retry: r.retry,
            status: r.status,
            errorMessage: stripAnsi(r.error?.message),
            tracePath: r.attachments.find(a => a.name === 'trace')?.path,
            screenshotPath: r.attachments.find(a => a.name === 'screenshot')?.path,
          })),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child); // nested describe blocks
  };

  report.suites.forEach(walk);
  return records;
}