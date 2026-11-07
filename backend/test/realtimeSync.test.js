import test from 'node:test';
import assert from 'node:assert/strict';
import { protect } from '../middleware/auth.js';
import { broadcastEvent, registerClient } from '../services/sseService.js';
import { createLog, getLogs } from '../controllers/logController.js';

test('auth middleware accepts demo-jwt-token-active and assigns demo user', () => {
  let nextCalled = false;
  const req = {
    headers: {
      authorization: 'Bearer demo-jwt-token-active',
    },
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  protect(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, 'user-demo-1');
  assert.equal(req.user.email, 'demo@lifeos.ai');
});

test('sseService registers client and broadcasts events', () => {
  let headersSet = {};
  let writtenData = [];

  const fakeRes = {
    setHeader(key, val) {
      headersSet[key] = val;
    },
    flushHeaders() {},
    write(str) {
      writtenData.push(str);
    },
    on() {},
  };

  const fakeReq = {
    on() {},
  };

  registerClient(fakeReq, fakeRes);
  assert.equal(headersSet['Content-Type'], 'text/event-stream');
  assert.equal(writtenData.length, 1);
  assert.match(writtenData[0], /connected/);

  broadcastEvent('test_event', { payload: 'hello' });
  assert.equal(writtenData.length, 2);
  assert.match(writtenData[1], /test_event/);
});

test('createLog updates existing date rather than duplicating', async () => {
  const date = '2099-05-20';
  const req1 = {
    user: { id: 'user-demo-1' },
    body: { date, studyHours: 2, codingHours: 1, sleepHours: 7 },
  };

  const createRes = () => ({
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  });

  const res1 = createRes();
  await createLog(req1, res1);
  assert.equal(res1.body.log.studyHours, 2);

  // Update same date
  const req2 = {
    user: { id: 'user-demo-1' },
    body: { date, studyHours: 4, codingHours: 3, sleepHours: 8 },
  };
  const res2 = createRes();
  await createLog(req2, res2);
  assert.equal(res2.body.log.studyHours, 4);

  const getRes = createRes();
  await getLogs({ user: { id: 'user-demo-1' } }, getRes);
  const matchingLogs = getRes.body.logs.filter((l) => l.date === date);
  assert.equal(matchingLogs.length, 1);
  assert.equal(matchingLogs[0].studyHours, 4);
});
