import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStreaks } from '../services/streakService.js';

const logsFor = (...dates) => dates.map((date) => ({ date }));

test('calculates a current streak through today', () => {
  assert.deepEqual(
    calculateStreaks(logsFor('2026-10-10', '2026-10-11', '2026-10-12'), '2026-10-12'),
    { currentStreak: 3, longestStreak: 3 }
  );
});

test('does not reset the current streak before the day ends', () => {
  assert.deepEqual(
    calculateStreaks(logsFor('2026-10-10', '2026-10-11'), '2026-10-12'),
    { currentStreak: 2, longestStreak: 2 }
  );
});

test('counts duplicate dates once and resets after a missed day', () => {
  assert.deepEqual(
    calculateStreaks(logsFor('2026-10-01', '2026-10-01', '2026-10-03'), '2026-10-03'),
    { currentStreak: 1, longestStreak: 1 }
  );
});

test('returns the longest streak even when it is not current', () => {
  assert.deepEqual(
    calculateStreaks(logsFor('2026-10-01', '2026-10-02', '2026-10-03', '2026-10-06'), '2026-10-06'),
    { currentStreak: 1, longestStreak: 3 }
  );
});

test('returns zero for users with no logs', () => {
  assert.deepEqual(calculateStreaks([], '2026-10-06'), { currentStreak: 0, longestStreak: 0 });
});
