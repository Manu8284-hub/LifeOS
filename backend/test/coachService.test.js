import test from 'node:test';
import assert from 'node:assert/strict';
import { answerCoachQuestion, buildCoachContext } from '../services/coachService.js';

const context = (overrides = {}) => buildCoachContext({
  user: { dailyStudyTarget: 2, codingTarget: 2, sleepTarget: 8, workoutTarget: 45 },
  logs: [
    { date: '2026-10-14', studyHours: 1, codingHours: 2, sleepHours: 7, gamingMinutes: 60, tasksPlanned: 5, tasksCompleted: 3, lifeScore: 70 },
    { date: '2026-10-13', studyHours: 1.5, codingHours: 0, sleepHours: 8, gamingMinutes: 30, tasksPlanned: 5, tasksCompleted: 4, lifeScore: 76 },
  ],
  goals: [{ title: 'Learn DSA', priority: 'high', currentProgress: 20, target: 100, status: 'active' }],
  ...overrides,
});

test('answers productivity questions from measured recent logs', () => {
  const answer = answerCoachQuestion('Why was my productivity low this week?', context());
  assert.match(answer, /2 recent logs/);
  assert.match(answer, /study averaged 1\.3h/);
  assert.match(answer, /tasks completed averaged 70%/);
});

test('reports coding consistency using logged coding days', () => {
  const answer = answerCoachQuestion('How consistent was my coding this month?', context());
  assert.match(answer, /coded on 1 day/);
  assert.match(answer, /averaged 1h/);
});

test('selects an active saved goal without inventing goals', () => {
  const answer = answerCoachQuestion('Which goal should I focus on next?', context());
  assert.match(answer, /Learn DSA/);
  assert.match(answer, /20% progress/);
  assert.equal(answerCoachQuestion('Which goal should I focus on next?', context({ goals: [] })), 'I do not have any saved goals to compare. Add a goal first, then I can help prioritize it.');
});

test('explains when history is insufficient', () => {
  assert.match(answerCoachQuestion('How consistent was my coding this month?', context({ logs: [context().recentLogs[0]] })), /only have one coding entry/);
  assert.match(answerCoachQuestion('Why was my productivity low?', context({ logs: [] })), /not have enough history/);
});
