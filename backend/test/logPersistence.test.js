import test from 'node:test';
import assert from 'node:assert/strict';
import { createLog, getLogs } from '../controllers/logController.js';
import { getLifeScoreHistory } from '../controllers/analyticsController.js';
import { demoState } from '../utils/demoData.js';

const createResponse = () => {
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      response.statusCode = code;
      return response;
    },
    json(body) {
      response.body = body;
      return response;
    },
  };
  return response;
};

test('a saved daily log can be retrieved for the same user', async () => {
  const date = '2099-01-01';
  const request = {
    user: { id: 'user-demo-1' },
    body: {
      date,
      studyHours: 3,
      codingHours: 2,
      tasksPlanned: 5,
      tasksCompleted: 4,
      sleepHours: 8,
      workoutMinutes: 30,
      waterIntake: 2,
      gamingMinutes: 20,
      socialMediaMinutes: 15,
      youtubeMinutes: 10,
      totalSpending: 100,
      mood: 8,
    },
  };

  const createdResponse = createResponse();
  await createLog(request, createdResponse);
  assert.equal(createdResponse.statusCode, 201);
  assert.equal(createdResponse.body.log.date, date);

  const logsResponse = createResponse();
  await getLogs({ user: request.user }, logsResponse);
  assert.equal(logsResponse.statusCode, 200);
  assert.deepEqual(logsResponse.body.logs.find((log) => log.date === date), createdResponse.body.log);

  demoState.logs.splice(demoState.logs.findIndex((log) => log.id === createdResponse.body.log.id), 1);
});

test('life score history only includes the authenticated user’s latest seven logs', async () => {
  const ownHistoryResponse = createResponse();
  await getLifeScoreHistory({ user: { id: 'user-demo-1' } }, ownHistoryResponse);

  assert.equal(ownHistoryResponse.statusCode, 200);
  assert.equal(ownHistoryResponse.body.history.length, 5);
  assert.deepEqual(ownHistoryResponse.body.history.map((point) => point.date), [
    '2026-09-26',
    '2026-09-27',
    '2026-09-28',
    '2026-09-29',
    '2026-09-30',
  ]);
  assert.deepEqual(ownHistoryResponse.body.history.map((point) => point.score), [72, 78, 67, 84, 76]);

  const response = createResponse();
  await getLifeScoreHistory({ user: { id: 'missing-user' } }, response);

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.history, []);
});
