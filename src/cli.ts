import { loadReport, collectTests } from './report';
import { detect } from './detect';
import { updateHistory, wasEverFlaky } from './history';

// 1. Read and flatten the report
const records = collectTests(loadReport());
console.log('AFTER report.ts:', records.length, 'runs. First one:', records[0]);

// 2. Judge each test
const verdicts = detect(records);
console.log('AFTER detect.ts:', verdicts);

// 3. Remember this run's verdicts
const history = updateHistory(verdicts);
console.log('AFTER history.ts:', history);

// 4. Sort into two lists
const flaky = verdicts.filter(v => v.kind === 'flaky' || wasEverFlaky(history[v.id]));
const failing = verdicts.filter(v => v.kind === 'failing' && !wasEverFlaky(history[v.id]));

// 5. Print
console.log('\nFlaky tests:');
console.table(flaky);
console.log('Failing every time:');
console.table(failing);