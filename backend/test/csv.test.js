import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyLogsToCsv, getExportableLogs } from '../../frontend/src/utils/csv.js';

test('formats CSV values with commas, quotes, and newlines safely', () => {
  const csv = dailyLogsToCsv([{
    userId: 'user-1',
    date: '2026-10-14',
    studyHours: 2,
    totalSpending: '100, "planned"\nreview',
    lifeScore: 88,
  }]);

  assert.match(csv, /^Date,Study Hours/);
  assert.match(csv, /"100, ""planned""\nreview"/);
});

test('exports only the requested user and valid date range', () => {
  const logs = [
    { userId: 'user-2', date: '2026-10-12', studyHours: 9 },
    { userId: 'user-1', date: '2026-10-13', studyHours: 2 },
    { userId: 'user-1', date: '2026-10-15', studyHours: 3 },
  ];

  assert.deepEqual(
    getExportableLogs(logs, 'user-1', '2026-10-13', '2026-10-14').map((log) => log.date),
    ['2026-10-13']
  );
  assert.throws(() => getExportableLogs(logs, 'user-1', '2026-10-15', '2026-10-14'), /start date/);
});

test('returns an empty export set when the user has no logs', () => {
  assert.deepEqual(getExportableLogs([], 'user-1'), []);
});
