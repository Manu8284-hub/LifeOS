import test from 'node:test';
import assert from 'node:assert/strict';
import { generateDailyInsight } from '../services/dailyInsightService.js';

test('suggests a realistic study session when the latest log is below target', () => {
  const insight = generateDailyInsight({ studyHours: 1, sleepHours: 8 }, { dailyStudyTarget: 2, sleepTarget: 8 });
  assert.match(insight, /below your study target/);
  assert.match(insight, /focused 1h session/);
});

test('acknowledges a coding target achievement', () => {
  const insight = generateDailyInsight({ studyHours: 2, sleepHours: 8, codingHours: 2 }, { dailyStudyTarget: 2, codingTarget: 2, sleepTarget: 8 });
  assert.match(insight, /reached your 2h coding target/);
});

test('suggests a better sleep routine when sleep is below target', () => {
  const insight = generateDailyInsight({ sleepHours: 6, studyHours: 2 }, { dailyStudyTarget: 2, sleepTarget: 8 });
  assert.match(insight, /against your 8h target/);
  assert.match(insight, /wind-down time/);
});

test('handles missing logs and targets without inventing activity', () => {
  assert.equal(generateDailyInsight(null, {}), 'Log today’s activity to receive a personalized insight.');
  assert.match(generateDailyInsight({ studyHours: 4 }, {}), /no clear target gap/);
});
