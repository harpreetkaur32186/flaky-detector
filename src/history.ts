import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Verdict } from './detect';

const FILE = 'reports/history.json';
export type History = Record<string, string[]>;

export function updateHistory(verdicts: Verdict[]): History {
  // Load what we remembered last time (or start empty)
  let history: History = {};
  if (existsSync(FILE)) {
    history = JSON.parse(readFileSync(FILE, 'utf8'));
  }

  // Add this run's verdict for each test, keep the last 20
  for (const v of verdicts) {
    if (!history[v.id]) history[v.id] = [];
    history[v.id].push(v.kind);
    history[v.id] = history[v.id].slice(-20);
  }

  // Save it for next time
  writeFileSync(FILE, JSON.stringify(history, null, 2));
  return history;
}

export function wasEverFlaky(verdicts: string[] = []): boolean {
  return verdicts.includes('flaky') ||
         (verdicts.includes('stable') && verdicts.includes('failing'));
}