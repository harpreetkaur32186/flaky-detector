import type { TestRecord } from './report';

export interface Verdict {
  id: string;
  kind: 'flaky' | 'failing' | 'stable';
  passed: number;
  failed: number;
  score: number;
}

export function detect(records: TestRecord[]): Verdict[] {
  // Step 1: group runs by test name
  // e.g. { "timing test": [run1, run2, run3], "broken test": [...] }
  const groups: Record<string, TestRecord[]> = {};
  for (const record of records) {
    if (!groups[record.id]) groups[record.id] = [];
    groups[record.id].push(record);
  }

  const verdicts: Verdict[] = [];

  for (const id in groups) {
    // Step 2: count passed and failed attempts across all runs of this test
    let passed = 0;
    let failed = 0;
    for (const run of groups[id]) {
      for (const attempt of run.attempts) {
        if (attempt.status === 'passed') passed++;
        else failed++;
      }
    }

    // Step 3: decide
    let kind: Verdict['kind'] = 'stable';
    if (passed > 0 && failed > 0) kind = 'flaky';
    else if (failed > 0) kind = 'failing';

    verdicts.push({ id, kind, passed, failed, score: failed / (passed + failed) });
  }

  return verdicts;
}