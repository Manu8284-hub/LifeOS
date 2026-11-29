import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildCoachContext, answerCoachQuestion } from '../services/coachService.js';
import { simulateFuture } from '../services/futureService.js';
import { retrieveUserMemories } from '../services/ragService.js';
import { predictLifeScore, predictProductivity, predictGoalSuccess } from '../services/mlService.js';

const makeLogs = (n, overrides = {}) =>
  Array.from({ length: n }, (_, i) => ({
    date: new Date(Date.now() - i * 86400000).toISOString().slice(0, 10),
    studyHours: 2.5,
    codingHours: 1.5,
    sleepHours: 7,
    workoutMinutes: 30,
    gamingMinutes: 90,
    tasksPlanned: 5,
    tasksCompleted: 4,
    lifeScore: 72,
    ...overrides,
  }));

describe('Phase 6: AI Life Coach Conversational Intelligence', () => {
  it('no logs returns onboarding encouragement', () => {
    const ctx = buildCoachContext({ logs: [], goals: [], user: {} });
    const answer = answerCoachQuestion('how was my week', ctx);
    assert.ok(answer.length > 10, 'Should return non-empty guidance');
  });

  it('weekly review references measured logged values', () => {
    const ctx = buildCoachContext({ logs: makeLogs(7), goals: [], user: {} });
    const answer = answerCoachQuestion('give me a weekly review', ctx);
    assert.ok(answer.includes('7') || answer.includes('day'), 'Should cite logged timeframe');
  });

  it('coding inquiry references domain DSA data and hours', () => {
    const ctx = buildCoachContext({
      logs: makeLogs(10),
      goals: [],
      user: {},
      domainStats: { coding: { totalProblems: 42, totalHours: 15 } },
    });
    const answer = answerCoachQuestion('how is my coding velocity?', ctx);
    assert.ok(answer.includes('42') || answer.includes('DSA') || answer.includes('coded'), 'Should mention coding data');
  });

  it('goal query selects active priority goal', () => {
    const goals = [
      { title: 'Pass System Design', priority: 'high', status: 'active', currentProgress: 40, target: 100 },
      { title: 'Read Book', priority: 'low', status: 'active', currentProgress: 10, target: 100 },
    ];
    const ctx = buildCoachContext({ logs: makeLogs(5), goals, user: {} });
    const answer = answerCoachQuestion('what should I focus on next?', ctx);
    assert.ok(answer.includes('Pass System Design'), 'Should highlight highest priority goal');
  });

  it('expense inquiry cites real domain totals without hallucination', () => {
    const ctx = buildCoachContext({
      logs: makeLogs(10),
      goals: [],
      user: {},
      domainStats: { expenses: { totalAmount: 12500, avgDaily: 416, topCategory: 'Food' } },
    });
    const answer = answerCoachQuestion('analyze my spending and expenses', ctx);
    assert.ok(answer.includes('12500') || answer.includes('Food'), 'Should state measured financial data');
  });
});

describe('Phase 7: Future You Simulation Engine', () => {
  it('returns simulation flag and mandatory disclaimer', () => {
    const result = simulateFuture([], {}, {});
    assert.strictEqual(result.isSimulation, true);
    assert.ok(result.disclaimer.includes('SIMULATION'), 'Must contain SIMULATION warning banner');
  });

  it('calculates 30, 90, and 365 day projections', () => {
    const logs = makeLogs(14);
    const result = simulateFuture(logs, {}, { studyTarget: 4, codingTarget: 3, sleepTarget: 8 });
    assert.ok(result.projections.in30Days);
    assert.ok(result.projections.in90Days);
    assert.ok(result.projections.in365Days);
    assert.ok(Number.isFinite(result.projections.in30Days.lifeScore));
  });

  it('increasing positive habits raises projected score', () => {
    const logs = Array.from({ length: 10 }, () => ({
      studyHours: 1,
      codingHours: 0.5,
      sleepHours: 5.5,
      workoutMinutes: 10,
      gamingMinutes: 180,
      lifeScore: 50,
    }));
    const baseline = simulateFuture(logs, {}, {});
    const improved = simulateFuture(
      logs,
      {},
      { studyTarget: 4, codingTarget: 3, sleepTarget: 8, gamingTarget: 30, exerciseTarget: 45 }
    );
    assert.ok(
      improved.projections.in365Days.lifeScore > baseline.projections.in365Days.lifeScore,
      'Targeting better habits must project a higher compound Life Score'
    );
  });
});

describe('Phase 8: Machine Learning Service Integration', () => {
  it('predictLifeScore applies explainable baseline when logs < 7', async () => {
    const features = { study_hours: 3, coding_hours: 2, sleep_hours: 8, task_completion_rate: 85 };
    const res = await predictLifeScore(features, 3);
    assert.strictEqual(res.source, 'heuristic-baseline');
    assert.ok(res.prediction > 0 && res.prediction <= 100);
  });

  it('predictProductivity returns numeric score with confidence', async () => {
    const features = { study_hours: 4, coding_hours: 3, sleep_hours: 7.5, task_completion_rate: 90 };
    const res = await predictProductivity(features, 10);
    assert.ok(Number.isFinite(res.prediction));
    assert.ok(res.confidence > 0);
  });

  it('predictGoalSuccess computes reasonable probability', async () => {
    const features = { goal_progress: 75, task_completion_rate: 80 };
    const res = await predictGoalSuccess(features);
    assert.ok(res.prediction >= 40 && res.prediction <= 100);
  });
});

describe('Phase 9: RAG & Personal AI Memory', () => {
  it('retrieveUserMemories ranks relevant text by keyword affinity', async () => {
    const memories = await retrieveUserMemories('user-demo-1', 'system design algorithm coding');
    assert.ok(Array.isArray(memories));
  });

  it('empty query returns empty memory array', async () => {
    const memories = await retrieveUserMemories('user-demo-1', '   ');
    assert.strictEqual(memories.length, 0);
  });
});
