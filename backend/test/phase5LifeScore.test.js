import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getLifeScoreBreakdown,
  getSummary,
  normalizeWeights,
  DEFAULT_WEIGHTS,
} from '../services/scoringService.js';

import {
  getDashboardData,
  getRecentActivities,
  getSummaryAnalytics,
} from '../controllers/analyticsController.js';

import { demoState } from '../utils/demoData.js';

const mockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(payload) {
      res.body = payload;
      return res;
    },
  };
  return res;
};

test('Phase 5: Weight normalization sums to 1.0 and handles custom weight vectors', () => {
  const normDefault = normalizeWeights();
  const sumDefault = Object.values(normDefault).reduce((acc, v) => acc + v, 0);
  assert.ok(Math.abs(sumDefault - 1.0) < 0.01, 'Default weights must normalize to 1.0');

  // Custom weights prioritizing coding and fitness
  const customWeights = { study: 0.1, coding: 0.4, sleep: 0.1, fitness: 0.3, expenses: 0.05, screenTime: 0.025, habits: 0.025 };
  const normCustom = normalizeWeights(customWeights);
  const sumCustom = Object.values(normCustom).reduce((acc, v) => acc + v, 0);
  assert.ok(Math.abs(sumCustom - 1.0) < 0.01, 'Custom weights must normalize to 1.0');
  assert.ok(normCustom.coding > normCustom.study, 'Custom weight priority preserved');
});

test('Phase 5: Life Score engine accurately computes transparent category sub-scores', () => {
  const user = {
    dailyStudyTarget: 2,
    codingTarget: 3,
    sleepTarget: 8,
    workoutTarget: 45,
    screenTimeLimit: 120,
    financialSavingTarget: 3000,
  };

  const highProductivityLog = {
    studyHours: 2,
    codingHours: 3,
    sleepHours: 8,
    sleepQuality: 9,
    workoutMinutes: 45,
    waterIntake: 3.0,
    gamingMinutes: 20,
    socialMediaMinutes: 20,
    youtubeMinutes: 10,
    totalSpending: 100,
    tasksPlanned: 5,
    tasksCompleted: 5,
  };

  const result = getLifeScoreBreakdown(highProductivityLog, user);
  assert.equal(result.studyScore, 100);
  assert.equal(result.codingScore, 100);
  assert.equal(result.sleepScore, 100);
  assert.equal(result.healthScore, 100);
  assert.equal(result.digitalScore, 100);
  assert.equal(result.financialScore, 100);
  assert.equal(result.productivityScore, 100);
  assert.equal(result.lifeScore, 100);

  // Test screen time penalty
  const distractedLog = {
    ...highProductivityLog,
    gamingMinutes: 180, // far exceeding 120m limit
    socialMediaMinutes: 60,
  };
  const distractedResult = getLifeScoreBreakdown(distractedLog, user);
  assert.ok(distractedResult.digitalScore < 75, 'Digital score penalized when exceeding limit');
  assert.ok(distractedResult.lifeScore < result.lifeScore, 'Composite score penalized by digital distraction');
});

test('Phase 5: Summary metrics calculate weekly average, monthly average, and daily deltas', () => {
  const logs = [
    { date: '2026-10-03', studyHours: 3, codingHours: 3, sleepHours: 8, workoutMinutes: 45, waterIntake: 3, tasksPlanned: 5, tasksCompleted: 5 },
    { date: '2026-10-02', studyHours: 1, codingHours: 1, sleepHours: 6, workoutMinutes: 0, waterIntake: 1, tasksPlanned: 5, tasksCompleted: 2 },
    { date: '2026-10-01', studyHours: 2, codingHours: 2, sleepHours: 7, workoutMinutes: 30, waterIntake: 2, tasksPlanned: 4, tasksCompleted: 3 },
  ];

  const user = { dailyStudyTarget: 2, codingTarget: 2, sleepTarget: 8, workoutTarget: 45 };
  const summary = getSummary(logs, user);

  assert.ok(summary.weeklyAverage > 0);
  assert.ok(summary.monthlyAverage > 0);
  assert.ok(typeof summary.deltaVsYesterday === 'number');
  // Day 0 (stronger) vs Day 1 (weaker) should result in positive delta
  assert.ok(summary.deltaVsYesterday > 0, 'Delta should reflect improvement vs yesterday');
});

test('Phase 5: Consolidated Dashboard API returns live activities and category breakdowns', async () => {
  const req = { user: { id: 'user-demo-1' } };
  const res = mockRes();

  await getDashboardData(req, res);
  assert.equal(res.statusCode, 200);
  assert.ok(res.body.success);

  const { dashboard } = res.body;
  assert.ok(dashboard.lifeScore, 'Dashboard must have lifeScore');
  assert.ok(typeof dashboard.lifeScore.score === 'number');
  assert.ok(dashboard.lifeScore.categoryScores, 'Must provide category sub-scores');
  assert.ok(dashboard.todaySummary, 'Must provide todaySummary');
  assert.ok(Array.isArray(dashboard.weeklyProductivity), 'Must provide weeklyProductivity points');
  assert.ok(Array.isArray(dashboard.recentActivities), 'Must provide real recent activities');
  assert.ok(dashboard.insight, 'Must provide daily insight');
});

test('Dashboard returns empty metrics instead of demo data for an unseeded account', async () => {
  const req = { user: { id: '65a000000000000000000001', email: 'new-user@example.com' } };
  const res = mockRes();

  await getDashboardData(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.dashboard.user.id, req.user.id);
  assert.equal(res.body.dashboard.lifeScore.score, 0);
  assert.deepEqual(res.body.dashboard.weeklyProductivity, []);
  assert.deepEqual(res.body.dashboard.recentActivities, []);
});

test('Phase 5: Recent Activities endpoint isolates user and returns activity feed', async () => {
  const req = { user: { id: 'user-demo-1' }, query: { limit: 5 } };
  const res = mockRes();

  await getRecentActivities(req, res);
  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body.activities));
  assert.ok(res.body.activities.length > 0);
  assert.ok(res.body.activities[0].title);
  assert.ok(res.body.activities[0].type);
});
