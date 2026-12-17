// Node's built-in tool for reading files
import { readFileSync } from 'node:fs';

// Read the report file as text, then turn the text into a JavaScript object. "any" tells TypeScript not to check the shape. Fine for exploring.
const report: any = JSON.parse(readFileSync('reports/results.json', 'utf8'));

// Level 1: report.suites is a list with one entry per test FILE
for (const file of report.suites) {
  console.log('FILE:', file.title);

  // Level 2: file.specs is a list with one entry per TEST in that file
  for (const test of file.specs) {
    console.log('  TEST:', test.title);

    // Level 3: test.tests is a list with one entry per RUN of the test; (more than one when you use --repeat-each or several browsers)
    for (const run of test.tests) {
      // run.status is the verdict for this whole run: "expected" (passed), "unexpected" (failed every attempt) or "flaky"
      console.log('    RUN STATUS:', run.status);

      // Level 4: run.results is a list with one entry per ATTEMPT; (attempt 0 is the first try; 1 and 2 are retries after a failure)
      for (const attempt of run.results) {
        // attempt.status is the result of this single try: "passed" or "failed"
        console.log('      attempt', attempt.retry, ':', attempt.status);
        console.log('        error:', attempt.error?.message?.split('\n')[0]);
      }
    }
  }
}