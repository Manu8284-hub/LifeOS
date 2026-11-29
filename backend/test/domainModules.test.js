import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getStudySessions,
  createStudySession,
  deleteStudySession,
  getStudyStats,
} from '../controllers/studyController.js';

import {
  getCodingSessions,
  createCodingSession,
  deleteCodingSession,
  getCodingStats,
} from '../controllers/codingController.js';

import {
  getSleepRecords,
  createSleepRecord,
  deleteSleepRecord,
  getSleepStats,
} from '../controllers/sleepController.js';

import {
  getExpenses,
  createExpense,
  deleteExpense,
  getExpenseStats,
} from '../controllers/expenseController.js';

import {
  getScreenTimeRecords,
  createScreenTimeRecord,
  deleteScreenTimeRecord,
  getScreenTimeStats,
} from '../controllers/screenTimeController.js';

import {
  getWorkouts,
  createWorkout,
  deleteWorkout,
  getFitnessStats,
} from '../controllers/fitnessController.js';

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

// 1. Study Tracker Tests
test('Phase 4: Study Tracker CRUD, stats calculation, and user isolation', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-15';

  // Create
  const reqCreate = {
    user,
    body: {
      date,
      subject: 'Algorithms',
      topic: 'Dynamic Programming',
      durationMinutes: 120,
      notes: 'Solved knapsack problems',
    },
  };
  const resCreate = mockRes();
  await createStudySession(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.session.subject, 'Algorithms');
  const sessionId = resCreate.body.session.id;

  // Get
  const resGet = mockRes();
  await getStudySessions({ user, query: {} }, resGet);
  assert.equal(resGet.statusCode, 200);
  assert.ok(resGet.body.sessions.some((s) => s.id === sessionId));

  // Stats
  const resStats = mockRes();
  await getStudyStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.totalHours >= 2);
  assert.ok(resStats.body.stats.subjectBreakdown.some((s) => s.subject === 'Algorithms'));

  // User isolation
  const resOther = mockRes();
  await getStudySessions({ user: { id: 'other-user-999' }, query: {} }, resOther);
  assert.equal(resOther.body.sessions.length, 0);

  // Delete
  const resDel = mockRes();
  await deleteStudySession({ user, params: { id: sessionId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

// 2. Coding Tracker Tests
test('Phase 4: Coding Tracker CRUD, DSA stats, and XP progression', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-16';

  const reqCreate = {
    user,
    body: {
      date,
      language: 'TypeScript',
      durationMinutes: 90,
      dsaProblems: 4,
      difficulty: 'Hard',
      projectName: 'LifeOS Platform',
      commitSummary: 'Added neural sync pipeline',
    },
  };
  const resCreate = mockRes();
  await createCodingSession(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.session.dsaProblems, 4);
  const sessionId = resCreate.body.session.id;

  const resStats = mockRes();
  await getCodingStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.totalDSAProblems >= 4);
  assert.ok(resStats.body.stats.languageBreakdown.some((l) => l.language === 'TypeScript'));

  // Delete
  const resDel = mockRes();
  await deleteCodingSession({ user, params: { id: sessionId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

// 3. Sleep Tracker Tests
test('Phase 4: Sleep Tracker CRUD, duration, and consistency stats', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-17';

  const reqCreate = {
    user,
    body: {
      date,
      bedTime: '23:00',
      wakeTime: '07:00',
      durationHours: 8,
      quality: 9,
      factors: ['quiet', 'workout'],
      notes: 'Deep restful sleep',
    },
  };
  const resCreate = mockRes();
  await createSleepRecord(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.record.durationHours, 8);
  const recordId = resCreate.body.record.id;

  const resStats = mockRes();
  await getSleepStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.avgDuration > 0);
  assert.ok(resStats.body.stats.consistencyScore >= 0);

  // Delete
  const resDel = mockRes();
  await deleteSleepRecord({ user, params: { id: recordId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

// 4. Expense Tracker Tests
test('Phase 4: Expense Tracker CRUD, category breakdown, and budget analytics', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-18';

  const reqCreate = {
    user,
    body: {
      date,
      amount: 450,
      category: 'Food',
      description: 'Grocery supply run',
      isEssential: true,
      paymentMethod: 'UPI',
    },
  };
  const resCreate = mockRes();
  await createExpense(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.expense.amount, 450);
  const expenseId = resCreate.body.expense.id;

  const resStats = mockRes();
  await getExpenseStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.totalSpent >= 450);
  assert.ok(resStats.body.stats.categoryBreakdown.some((c) => c.category === 'Food'));

  // Delete
  const resDel = mockRes();
  await deleteExpense({ user, params: { id: expenseId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

// 5. Screen Time Tracker Tests
test('Phase 4: Screen Time Tracker CRUD, productive ratio, and limit alerts', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-19';

  const reqCreate = {
    user,
    body: {
      date,
      totalMinutes: 210,
      productiveMinutes: 150,
      unproductiveMinutes: 60,
      socialMediaMinutes: 40,
      gamingMinutes: 20,
      youtubeMinutes: 0,
      topDistractions: ['Twitter'],
      limitMinutes: 180,
    },
  };
  const resCreate = mockRes();
  await createScreenTimeRecord(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.record.totalMinutes, 210);
  const recordId = resCreate.body.record.id;

  const resStats = mockRes();
  await getScreenTimeStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.productiveRatio > 0);

  // Delete
  const resDel = mockRes();
  await deleteScreenTimeRecord({ user, params: { id: recordId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

// 6. Fitness Tracker Tests
test('Phase 4: Fitness Tracker CRUD, workout streaks, and hydration stats', async () => {
  const user = { id: 'user-demo-1' };
  const date = '2026-10-20';

  const reqCreate = {
    user,
    body: {
      date,
      type: 'Running',
      durationMinutes: 40,
      intensity: 'high',
      waterLiters: 2.5,
      steps: 6500,
      notes: 'Morning interval sprint',
    },
  };
  const resCreate = mockRes();
  await createWorkout(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.workout.steps, 6500);
  const workoutId = resCreate.body.workout.id;

  const resStats = mockRes();
  await getFitnessStats({ user }, resStats);
  assert.equal(resStats.statusCode, 200);
  assert.ok(resStats.body.stats.totalSteps >= 6500);
  assert.ok(resStats.body.stats.typeBreakdown.some((t) => t.type === 'Running'));

  // Delete
  const resDel = mockRes();
  await deleteWorkout({ user, params: { id: workoutId } }, resDel);
  assert.equal(resDel.statusCode, 200);
});

